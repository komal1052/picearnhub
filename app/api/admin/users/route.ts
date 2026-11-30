import { NextRequest, NextResponse } from "next/server";
import { BadgeType, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

const ALLOWED_BADGES: BadgeType[] = ["NONE", "BLUE_VERIFIED", "FIRE_CREATOR", "LEGENDARY"];
const ALLOWED_ROLES: Role[] = ["USER", "CREATOR", "MODERATOR", "ADMIN"];

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        location: true,
        role: true,
        badge: true,
        pointsBalance: true,
        walletBalance: true,
        createdAt: true,
        _count: {
          select: { photos: true, votesCast: true },
        },
      },
    });

    return NextResponse.json({
      users: users.map((u) => ({
        ...u,
        walletBalance: Number(u.walletBalance),
      })),
    });
  } catch (error) {
    console.error("Admin users GET error:", error);
    return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { userId, badge, role } = await req.json();
    if (!userId) {
      return NextResponse.json({ error: "User ID is required." }, { status: 400 });
    }

    const data: { badge?: BadgeType; role?: Role } = {};
    if (badge && ALLOWED_BADGES.includes(badge)) data.badge = badge;
    if (role && ALLOWED_ROLES.includes(role)) data.role = role;

    const updated = await prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, badge: true, role: true },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (error) {
    console.error("Admin users PATCH error:", error);
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}
