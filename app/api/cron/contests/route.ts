import { NextRequest, NextResponse } from "next/server";
import { resolveExpiredContests } from "@/lib/contest-resolver";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization")?.trim();
  const headerSecret = req.headers.get("x-cron-secret")?.trim();
  const querySecret = req.nextUrl.searchParams.get("secret")?.trim();
  const expectedSecret = (process.env.CRON_SECRET || "picearnhub_super_secret_cron_key_2026").trim();

  const isAuthorized =
    authHeader === `Bearer ${expectedSecret}` ||
    headerSecret === expectedSecret ||
    querySecret === expectedSecret;

  if (!isAuthorized) {
    return NextResponse.json({ error: "অননুমোদিত রিকোয়েস্ট (Unauthorized)" }, { status: 401 });
  }

  if (process.env.ENABLE_AUTO_CONTEST_CRON !== "true") {
    return NextResponse.json({
      success: true,
      disabled: true,
      message: "Auto contest cron is currently paused.",
    });
  }

  try {
    const results = await resolveExpiredContests();
    return NextResponse.json({
      success: true,
      message: `${results.length}টি কনটেস্ট সফলভাবে সমাপ্ত ও পরবর্তী সাইকেল চালু হয়েছে।`,
      resolved: results,
    });
  } catch (error: any) {
    console.error("Cron error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
