import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { resolveContestById } from "@/lib/contest-resolver";

// GET: সকল চলমান ও সমাপ্ত কনটেস্ট দেখা
export async function GET() {
  try {
    const contests = await prisma.contest.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { entries: true },
        },
      },
    });
    return NextResponse.json({ contests });
  } catch {
    return NextResponse.json({ contests: [] });
  }
}

// POST: অ্যাডমিন প্যানেল থেকে নতুন কনটেস্ট চালু করা
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন কনটেস্ট তৈরি করতে পারবেন।" }, { status: 403 });
    }

    const { title, tier, prizePool, durationDays, allowAi } = await req.json();

    if (!title || !prizePool) {
      return NextResponse.json({ error: "কনটেস্টের নাম এবং প্রাইজমানি দেওয়া আবশ্যক।" }, { status: 400 });
    }

    const startTime = new Date();
    const days = durationDays
      ? parseFloat(durationDays)
      : tier === "HOURLY_24"
      ? 1
      : tier === "WEEKLY_7D"
      ? 7
      : 30;
    const endTime = new Date(startTime.getTime() + days * 24 * 60 * 60 * 1000);

    const newContest = await prisma.contest.create({
      data: {
        title: String(title).trim(),
        tier: tier || "HOURLY_24",
        prizePool: parseFloat(prizePool),
        startTime,
        endTime,
        status: "ACTIVE",
        allowAi: allowAi ?? true,
      },
    });

    return NextResponse.json({ success: true, contest: newContest });
  } catch (error: any) {
    console.error("Contest creation error:", error);
    return NextResponse.json({ error: error.message || "কনটেস্ট তৈরি ব্যর্থ হয়েছে।" }, { status: 500 });
  }
}

// PATCH: অ্যাডমিন ১-ক্লিকে অ্যাক্টিভ কনটেস্টের বিজয়ী ঘোষণা ও নতুন সাইকেল চালু
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { contestId } = await req.json();
    if (!contestId) {
      return NextResponse.json({ error: "Contest ID is required." }, { status: 400 });
    }

    const outcome = await resolveContestById(String(contestId));
    return NextResponse.json({ success: true, outcome });
  } catch (error: any) {
    if (error?.message === "CONTEST_NOT_FOUND") {
      return NextResponse.json({ error: "কনটেস্ট খুঁজে পাওয়া যায়নি।" }, { status: 404 });
    }
    if (error?.message === "CONTEST_NOT_ACTIVE") {
      return NextResponse.json({ error: "এই কনটেস্টটি ইতিমধ্যেই সমাপ্ত হয়েছে।" }, { status: 400 });
    }
    console.error("Admin contest resolve error:", error);
    return NextResponse.json({ error: "কনটেস্ট নিষ্পত্তি ব্যর্থ হয়েছে।" }, { status: 500 });
  }
}
