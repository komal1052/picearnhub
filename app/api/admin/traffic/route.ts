import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { prisma, withDbRetry } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type RangeKey = "24h" | "7d" | "30d" | "all";

function getSinceDate(range: RangeKey): Date | null {
  const now = Date.now();
  if (range === "24h") return new Date(now - 24 * 60 * 60 * 1000);
  if (range === "7d") return new Date(now - 7 * 24 * 60 * 60 * 1000);
  if (range === "30d") return new Date(now - 30 * 24 * 60 * 60 * 1000);
  return null;
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as { role?: string }).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const searchParams = req.nextUrl.searchParams;
    const rawRange = searchParams.get("range") || "7d";
    const range: RangeKey =
      rawRange === "24h" || rawRange === "7d" || rawRange === "30d" || rawRange === "all"
        ? rawRange
        : "7d";
    const includeBots = searchParams.get("includeBots") === "1";

    const since = getSinceDate(range);
    const where: Prisma.PageVisitWhereInput = {
      ...(since ? { createdAt: { gte: since } } : {}),
      ...(includeBots ? {} : { isBot: false }),
    };

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const last15Min = new Date(Date.now() - 15 * 60 * 1000);

    const [
      totalVisits,
      todayVisits,
      activeVisitorsRows,
      uniqueVisitorRows,
      botVisits,
      bySource,
      byPath,
      byCountry,
      byDevice,
      byCampaign,
      recentVisits,
      dailyTrendRaw,
    ] = await withDbRetry(() =>
      Promise.all([
        prisma.pageVisit.count({ where }),
        prisma.pageVisit.count({
          where: {
            createdAt: { gte: todayStart },
            ...(includeBots ? {} : { isBot: false }),
          },
        }),
        prisma.pageVisit.groupBy({
          by: ["visitorId"],
          where: { createdAt: { gte: last15Min }, isBot: false },
        }),
        prisma.pageVisit.groupBy({
          by: ["visitorId"],
          where,
        }),
        prisma.pageVisit.count({
          where: {
            ...(since ? { createdAt: { gte: since } } : {}),
            isBot: true,
          },
        }),
        prisma.pageVisit.groupBy({
          by: ["source"],
          where,
          _count: { source: true },
          orderBy: { _count: { source: "desc" } },
          take: 10,
        }),
        prisma.pageVisit.groupBy({
          by: ["path"],
          where,
          _count: { path: true },
          orderBy: { _count: { path: "desc" } },
          take: 10,
        }),
        prisma.pageVisit.groupBy({
          by: ["country"],
          where,
          _count: { country: true },
          orderBy: { _count: { country: "desc" } },
          take: 10,
        }),
        prisma.pageVisit.groupBy({
          by: ["deviceType"],
          where,
          _count: { deviceType: true },
          orderBy: { _count: { deviceType: "desc" } },
        }),
        prisma.pageVisit.groupBy({
          by: ["utmCampaign", "utmSource"],
          where: { ...where, utmCampaign: { not: null } },
          _count: { utmCampaign: true },
          orderBy: { _count: { utmCampaign: "desc" } },
          take: 10,
        }),
        prisma.pageVisit.findMany({
          where,
          orderBy: { createdAt: "desc" },
          take: 100,
          select: {
            id: true,
            path: true,
            visitorId: true,
            source: true,
            referrer: true,
            utmSource: true,
            utmMedium: true,
            utmCampaign: true,
            refCode: true,
            country: true,
            city: true,
            deviceType: true,
            browser: true,
            os: true,
            isBot: true,
            ipAddress: true,
            createdAt: true,
          },
        }),
        prisma.pageVisit.findMany({
          where: {
            createdAt: { gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
            ...(includeBots ? {} : { isBot: false }),
          },
          select: { createdAt: true },
          orderBy: { createdAt: "asc" },
        }),
      ])
    );

    const dailyMap = new Map<string, number>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, 0);
    }
    for (const row of dailyTrendRaw) {
      const key = row.createdAt.toISOString().slice(0, 10);
      if (dailyMap.has(key)) {
        dailyMap.set(key, (dailyMap.get(key) || 0) + 1);
      }
    }

    return NextResponse.json({
      summary: {
        totalVisits,
        uniqueVisitors: uniqueVisitorRows.length,
        todayVisits,
        activeNow: activeVisitorsRows.length,
        botVisits,
      },
      breakdowns: {
        sources: bySource.map((r) => ({ label: r.source, count: r._count.source })),
        pages: byPath.map((r) => ({ label: r.path, count: r._count.path })),
        countries: byCountry.map((r) => ({
          label: r.country || "Unknown",
          count: r._count.country,
        })),
        devices: byDevice.map((r) => ({
          label: r.deviceType,
          count: r._count.deviceType,
        })),
        campaigns: byCampaign.map((r) => ({
          campaign: r.utmCampaign || "-",
          source: r.utmSource || "-",
          count: r._count.utmCampaign,
        })),
        dailyTrend: Array.from(dailyMap.entries()).map(([date, count]) => ({
          date,
          count,
        })),
      },
      recentVisits,
    });
  } catch (error) {
    console.error("Admin traffic GET error:", error);
    return NextResponse.json(
      { error: "Failed to load traffic analytics." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as { role?: string }).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const mode = req.nextUrl.searchParams.get("mode") || "bots";
    if (mode === "all") {
      const deleted = await prisma.pageVisit.deleteMany({});
      return NextResponse.json({ deleted: deleted.count });
    }

    const deleted = await prisma.pageVisit.deleteMany({
      where: { isBot: true },
    });
    return NextResponse.json({ deleted: deleted.count });
  } catch (error) {
    console.error("Admin traffic DELETE error:", error);
    return NextResponse.json({ error: "Failed to clear logs." }, { status: 500 });
  }
}
