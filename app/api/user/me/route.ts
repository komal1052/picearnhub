import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        bio: true,
        location: true,
        avatarUrl: true,
        image: true,
        role: true,
        badge: true,
        walletBalance: true,
        pendingPayout: true,
        lifetimeEarned: true,
        pointsBalance: true,
        referralCode: true,
        lastDailyCheckin: true,
        createdAt: true,
        photos: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            title: true,
            imageUrl: true,
            category: true,
            aspectRatio: true,
            voteCount: true,
            viewCount: true,
            downloadCount: true,
            isAiGenerated: true,
            status: true,
            createdAt: true,
          },
        },
        transactions: {
          orderBy: { createdAt: "desc" },
          take: 25,
        },
        pointTransactions: {
          orderBy: { createdAt: "desc" },
          take: 25,
        },
      },
    });

    if (!user) {
      return NextResponse.json({ user: null }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        ...user,
        avatarUrl: user.avatarUrl || user.image,
        walletBalance: Number(user.walletBalance),
        pendingPayout: Number(user.pendingPayout),
        lifetimeEarned: Number(user.lifetimeEarned),
        transactions: user.transactions.map((t) => ({
          ...t,
          amount: Number(t.amount),
        })),
      },
    });
  } catch (error) {
    console.error("User me error:", error);
    return NextResponse.json({ error: "Failed to load user profile." }, { status: 500 });
  }
}
