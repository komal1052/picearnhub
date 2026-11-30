import { NextRequest, NextResponse } from "next/server";
import { ResolutionTier } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

const TIER_COSTS: Record<string, { dbTier: ResolutionTier; points: number; reason: "UNLOCK_1080P_SPENT" | "UNLOCK_2K_SPENT" }> = {
  "720P_CLEAN": { dbTier: "RES_720P", points: 5, reason: "UNLOCK_1080P_SPENT" },
  "1080P": { dbTier: "RES_1080P", points: 10, reason: "UNLOCK_1080P_SPENT" },
  "2K": { dbTier: "RES_2K", points: 25, reason: "UNLOCK_2K_SPENT" },
};

export async function POST(req: NextRequest) {
  try {
    const { photoId, tier, method } = await req.json();
    if (!photoId) {
      return NextResponse.json({ error: "Photo ID is required." }, { status: 400 });
    }

    const session = await auth();
    const userId = session?.user?.id || null;
    const clientIp =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      "127.0.0.1";

    if (tier === "720P_WM") {
      await prisma.photo.update({
        where: { id: photoId },
        data: { downloadCount: { increment: 1 } },
      }).catch(() => {});
      return NextResponse.json({ success: true });
    }

    const cfg = TIER_COSTS[tier];
    if (!cfg) {
      return NextResponse.json({ error: "Invalid download tier." }, { status: 400 });
    }

    if (method === "POINTS") {
      if (!userId) {
        return NextResponse.json({ error: "পয়েন্ট দিয়ে ডাউনলোড আনলক করতে লগইন করুন।" }, { status: 401 });
      }

      const result = await prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: { id: true, pointsBalance: true },
        });
        if (!user || user.pointsBalance < cfg.points) {
          throw new Error("INSUFFICIENT_POINTS");
        }
        const updatedUser = await tx.user.update({
          where: { id: userId },
          data: { pointsBalance: { decrement: cfg.points } },
          select: { pointsBalance: true },
        });
        await tx.pointTransaction.create({
          data: {
            userId,
            amount: -cfg.points,
            reason: cfg.reason,
            description: `Unlocked ${tier} download`,
          },
        });
        await tx.unlockedPhoto.create({
          data: {
            userId,
            photoId,
            tier: cfg.dbTier,
            clientIp,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });
        await tx.photo.update({
          where: { id: photoId },
          data: { downloadCount: { increment: 1 } },
        });
        return updatedUser.pointsBalance;
      });

      return NextResponse.json({ success: true, pointsBalance: result });
    }

    // Ad-verified unlock
    await prisma.$transaction([
      prisma.unlockedPhoto.create({
        data: {
          userId,
          photoId,
          tier: cfg.dbTier,
          clientIp,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      }),
      prisma.photo.update({
        where: { id: photoId },
        data: { downloadCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error?.message === "INSUFFICIENT_POINTS") {
      return NextResponse.json({ error: "আপনার একাউন্টে পর্যাপ্ত পয়েন্ট নেই।" }, { status: 400 });
    }
    console.error("Download unlock error:", error);
    return NextResponse.json({ error: "ডাউনলোড আনলক ব্যর্থ হয়েছে।" }, { status: 500 });
  }
}
