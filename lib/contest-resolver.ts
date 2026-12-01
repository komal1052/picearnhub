import { prisma } from "@/lib/prisma";
import { notifyContestWinnerAlert } from "@/lib/telegram";

export interface ResolvedContestOutcome {
  contestId: string;
  contestTitle: string;
  winnerName: string | null;
  prize: string;
  votes: number;
  entriesCount: number;
}

async function resolveSingleContestRecord(contest: {
  id: string;
  title: string;
  tier: "HOURLY_24" | "WEEKLY_7D" | "MONTHLY_30D";
  prizePool: any;
  allowAi: boolean;
  entries: {
    id: string;
    userId: string;
    votesReceived: number;
  }[];
}): Promise<ResolvedContestOutcome> {
  const nextDurationHours =
    contest.tier === "HOURLY_24" ? 24 : contest.tier === "WEEKLY_7D" ? 7 * 24 : 30 * 24;
  const nextStart = new Date();
  const nextEnd = new Date(nextStart.getTime() + nextDurationHours * 60 * 60 * 1000);

  if (contest.entries.length === 0) {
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

    return {
      contestId: contest.id,
      contestTitle: contest.title,
      winnerName: null,
      prize: contest.prizePool.toString(),
      votes: 0,
      entriesCount: 0,
    };
  }

  const winnerEntry = contest.entries[0];
  const prizeAmount = contest.prizePool;

  const outcome = await prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.update({
      where: { id: winnerEntry.userId },
      data: {
        walletBalance: { increment: prizeAmount },
        lifetimeEarned: { increment: prizeAmount },
        badge:
          winnerEntry.votesReceived >= 100
            ? "FIRE_CREATOR"
            : winnerEntry.votesReceived >= 50
            ? "BLUE_VERIFIED"
            : undefined,
      },
    });

    await tx.contestEntry.update({
      where: { id: winnerEntry.id },
      data: { isWinner: true, rankPosition: 1 },
    });

    await tx.contest.update({
      where: { id: contest.id },
      data: { status: "COMPLETED" },
    });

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

    return {
      contestId: contest.id,
      contestTitle: contest.title,
      winnerName: updatedUser.name || "ফটোগ্রাফার",
      prize: prizeAmount.toString(),
      votes: winnerEntry.votesReceived,
      entriesCount: contest.entries.length,
    };
  });

  notifyContestWinnerAlert({
    contestTitle: outcome.contestTitle,
    winnerName: outcome.winnerName || "ফটোগ্রাফার",
    prizeAmount: outcome.prize,
    votes: outcome.votes,
  }).catch(() => {});

  return outcome;
}

export async function resolveContestById(contestId: string): Promise<ResolvedContestOutcome> {
  const contest = await prisma.contest.findUnique({
    where: { id: contestId },
    include: {
      entries: {
        orderBy: [{ votesReceived: "desc" }, { createdAt: "asc" }],
        select: { id: true, userId: true, votesReceived: true },
      },
    },
  });

  if (!contest) {
    throw new Error("CONTEST_NOT_FOUND");
  }
  if (contest.status !== "ACTIVE") {
    throw new Error("CONTEST_NOT_ACTIVE");
  }

  return resolveSingleContestRecord(contest);
}

export async function resolveExpiredContests(): Promise<ResolvedContestOutcome[]> {
  const now = new Date();
  const expiredContests = await prisma.contest.findMany({
    where: {
      status: "ACTIVE",
      endTime: { lte: now },
    },
    include: {
      entries: {
        orderBy: [{ votesReceived: "desc" }, { createdAt: "asc" }],
        select: { id: true, userId: true, votesReceived: true },
      },
    },
  });

  const results: ResolvedContestOutcome[] = [];
  for (const contest of expiredContests) {
    const outcome = await resolveSingleContestRecord(contest);
    if (outcome.entriesCount > 0) {
      results.push(outcome);
    }
  }
  return results;
}
