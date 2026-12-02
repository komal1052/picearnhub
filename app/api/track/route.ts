import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  classifyTrafficSource,
  cleanOptionalText,
  parseUserAgent,
  safeDecodeHeader,
  sanitizePath,
} from "@/lib/traffic";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const rateBlocked = enforceRateLimit(req, "track-visit", 120, 60 * 1000);
    if (rateBlocked) {
      return NextResponse.json({ tracked: false }, { status: 429 });
    }

    const body = (await req.json().catch(() => null)) as {
      path?: string;
      visitorId?: string;
      referrer?: string;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      refCode?: string;
    } | null;

    if (!body) {
      return NextResponse.json({ tracked: false }, { status: 400 });
    }

    const path = sanitizePath(body.path);
    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ tracked: false, skipped: "internal" });
    }

    const ip = getClientIp(req);
    const userAgent = cleanOptionalText(req.headers.get("user-agent"), 300);
    const fallbackVisitorId = crypto
      .createHash("sha256")
      .update(`${ip}:${userAgent || ""}`)
      .digest("hex")
      .slice(0, 16);

    const visitorId =
      cleanOptionalText(body.visitorId, 64) || `anon_${fallbackVisitorId}`;

    const referrer = cleanOptionalText(
      body.referrer || req.headers.get("referer"),
      400
    );
    const utmSource = cleanOptionalText(body.utmSource, 80);
    const utmMedium = cleanOptionalText(body.utmMedium, 80);
    const utmCampaign = cleanOptionalText(body.utmCampaign, 120);
    const refCode = cleanOptionalText(body.refCode, 40);

    const source = classifyTrafficSource({
      utmSource,
      referrer,
      refCode,
      siteHost: req.headers.get("host"),
    });

    const parsedUa = parseUserAgent(userAgent);
    const country = safeDecodeHeader(
      req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry")
    );
    const city = safeDecodeHeader(req.headers.get("x-vercel-ip-city"));

    await prisma.pageVisit.create({
      data: {
        path,
        visitorId,
        source,
        referrer,
        utmSource,
        utmMedium,
        utmCampaign,
        refCode,
        country,
        city,
        deviceType: parsedUa.deviceType,
        browser: parsedUa.browser,
        os: parsedUa.os,
        isBot: parsedUa.isBot,
        userAgent,
        ipAddress: ip,
      },
    });

    return NextResponse.json({ tracked: true });
  } catch (error) {
    console.error("Track visit POST error:", error);
    return NextResponse.json({ tracked: false }, { status: 200 });
  }
}
