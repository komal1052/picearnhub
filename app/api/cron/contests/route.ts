import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifyContestWinnerAlert } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  // ১. ক্রন জব পাসওয়ার্ড সিকিউরিটি চেক (Header অথবা ?secret= কুয়েরি প্যারাম)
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
    const now = new Date();

    // মেয়াদ শেষ হওয়া অ্যাক্টিভ কনটেস্ট খোঁজা
    const expiredContests = await prisma.contest.findMany({
      where: {
        status: "ACTIVE",
        endTime: { lte: now },
      },
      include: {
        entries: {
          orderBy: { votesReceived: "desc" },
          include: { user: true, photo: true },
        },
      },
    });

    const results = [];

    for (const contest of expiredContests) {
      const nextDurationHours =
        contest.tier === "HOURLY_24" ? 24 : contest.tier === "WEEKLY_7D" ? 7 * 24 : 30 * 24;
      const nextStart = new Date();
      const nextEnd = new Date(nextStart.getTime() + nextDurationHours * 60 * 60 * 1000);

      if (contest.entries.length === 0) {
        // কোনো এন্ট্রি না থাকলে কনটেস্ট সমাপ্ত করে পরবর্তী সাইকেল চালু
        await prisma.$transaction([
          prisma.contest.update({
            where: { id: contest.id },
            data: { status: "COMPLETED" },
          }),
          prisma.contest.create({
            data: {
              title: contest.title,
              tier: contest.tier,
              prizePool: contest.prizePool,
              startTime: nextStart,
              endTime: nextEnd,
              status: "ACTIVE",
              allowAi: contest.allowAi,
            },
          }),
        ]);
        continue;
      }

      // ১নং বিজয়ী (সর্বোচ্চ ভোট পাওয়া ছবি)
      const winnerEntry = contest.entries[0];
      const prizeAmount = contest.prizePool;

      // ডাটাবেসে বিজয়ী ঘোষণা ও ওয়ালেট ব্যালেন্স যোগ
      const outcome = await prisma.$transaction(async (tx) => {
        // ইউজারের অ্যাকাউন্টে ব্যালেন্স যোগ (উইথড্র করার সময় অবশ্যই অ্যাডমিন অনুমোদন লাগবে)
        const updatedUser = await tx.user.update({
          where: { id: winnerEntry.userId },
          data: {
            walletBalance: { increment: prizeAmount },
            lifetimeEarned: { increment: prizeAmount },
            badge: winnerEntry.votesReceived >= 100 ? "FIRE_CREATOR" : winnerEntry.votesReceived >= 50 ? "BLUE_VERIFIED" : undefined,
          },
        });

        // বিজয়ী চিহ্নিত করা
        await tx.contestEntry.update({
          where: { id: winnerEntry.id },
          data: { isWinner: true, rankPosition: 1 },
        });

        // কনটেস্ট সমাপ্ত করা
        await tx.contest.update({
          where: { id: contest.id },
          data: { status: "COMPLETED" },
        });

        // পরবর্তী নতুন কনটেস্ট সাইকেল স্বয়ংক্রিয়ভাবে চালু করা
        await tx.contest.create({
          data: {
            title: contest.title,
            tier: contest.tier,
            prizePool: contest.prizePool,
            startTime: nextStart,
            endTime: nextEnd,
            status: "ACTIVE",
            allowAi: contest.allowAi,
          },
        });

        return { winnerName: updatedUser.name || "ফটোগ্রাফার", contestTitle: contest.title, prize: prizeAmount.toString(), votes: winnerEntry.votesReceived };
      });

      // টেলিগ্রামে অ্যাডমিনকে বিজয়ী হওয়ার বার্তা পাঠানো
      notifyContestWinnerAlert({
        contestTitle: outcome.contestTitle,
        winnerName: outcome.winnerName,
        prizeAmount: outcome.prize,
        votes: outcome.votes,
      }).catch(() => {});

      results.push(outcome);
    }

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