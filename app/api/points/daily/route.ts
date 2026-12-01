import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "দৈনিক বোনাস নিতে অনুগ্রহ করে প্রথমে লগইন করুন।" },
        { status: 401 }
      );
    }
    const userId = session.user.id;

    const now = new Date();
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, pointsBalance: true, lastDailyCheckin: true },
      });

      if (!user) throw new Error("USER_NOT_FOUND");

      if (user.lastDailyCheckin) {
        const elapsedMs = now.getTime() - user.lastDailyCheckin.getTime();
        if (elapsedMs < 24 * 60 * 60 * 1000) {
          throw new Error("ALREADY_CLAIMED");
        }
      }

      const updated = await tx.user.update({
        where: { id: user.id },
        data: {
          pointsBalance: { increment: 10 },
          lastDailyCheckin: now,
        },
        select: { pointsBalance: true, lastDailyCheckin: true },
      });

      await tx.pointTransaction.create({
        data: {
          userId: user.id,
          amount: 10,
          reason: "DAILY_CHECKIN",
          description: "Daily check-in reward (+10 points)",
        },
      });

      return updated;
    });

    return NextResponse.json({
      success: true,
      pointsBalance: result.pointsBalance,
      lastDailyCheckin: result.lastDailyCheckin?.toISOString() || now.toISOString(),
    });
  } catch (error: any) {
    if (error?.message === "ALREADY_CLAIMED") {
      return NextResponse.json(
        { error: "আপনি আজকের দৈনিক বোনাস ইতোমধ্যে নিয়ে নিয়েছেন। ২৪ ঘণ্টা পর আবার আসুন।" },
        { status: 400 }
      );
    }
    console.error("Daily points error:", error);
    return NextResponse.json({ error: "দৈনিক বোনাস সংগ্রহ ব্যর্থ হয়েছে।" }, { status: 500 });
  }
}
