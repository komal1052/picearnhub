import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { name, phone, bio, location, avatarUrl } = await req.json();

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: name !== undefined ? String(name).trim() || undefined : undefined,
        phone: phone !== undefined ? String(phone).trim() : undefined,
        bio: bio !== undefined ? String(bio).trim() : undefined,
        location: location !== undefined ? String(location).trim() : undefined,
        avatarUrl: avatarUrl || undefined,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        bio: true,
        location: true,
        avatarUrl: true,
        role: true,
        pointsBalance: true,
        walletBalance: true,
        pendingPayout: true,
        lifetimeEarned: true,
        badge: true,
        referralCode: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully!",
      user: {
        ...updatedUser,
        walletBalance: Number(updatedUser.walletBalance),
        pendingPayout: Number(updatedUser.pendingPayout),
        lifetimeEarned: Number(updatedUser.lifetimeEarned),
      },
    });
  } catch (error: any) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: error.message || "Failed to update profile." }, { status: 500 });
  }
}
