import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, referralCode } = await req.json();

    if (!email || !name || !password) {
      return NextResponse.json({ error: "Name, Email, and Password are required." }, { status: 400 });
    }

    const cleanEmail = String(email).toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "This email is already registered. Please log in." },
        { status: 400 }
      );
    }

    let referrerId: string | null = null;
    if (referralCode && typeof referralCode === "string" && referralCode.trim()) {
      const referrer = await prisma.user.findUnique({
        where: { referralCode: referralCode.trim() },
        select: { id: true },
      });
      if (referrer) referrerId = referrer.id;
    }

    const newUser = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: String(name).trim(),
          email: cleanEmail,
          password: hashPassword(String(password)),
          referredById: referrerId,
        },
        select: {
          id: true,
          name: true,
          email: true,
          pointsBalance: true,
          walletBalance: true,
          badge: true,
          role: true,
          referralCode: true,
        },
      });

      await tx.pointTransaction.create({
        data: {
          userId: created.id,
          amount: 50,
          reason: "SIGNUP_BONUS",
          description: "Welcome bonus points for joining PicEarnHub",
        },
      });

      if (referrerId) {
        await tx.user.update({
          where: { id: referrerId },
          data: { pointsBalance: { increment: 25 } },
        });
        await tx.pointTransaction.create({
          data: {
            userId: referrerId,
            amount: 25,
            reason: "REFERRAL_BONUS",
            description: `Referral bonus for inviting ${created.name || created.email}`,
          },
        });
      }

      return created;
    });

    return NextResponse.json({
      success: true,
      message: "Account created successfully with 50 bonus points!",
      user: {
        ...newUser,
        walletBalance: Number(newUser.walletBalance),
      },
    });
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: error.message || "Failed to create user account." }, { status: 400 });
  }
}
