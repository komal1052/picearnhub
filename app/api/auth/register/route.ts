import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { creditReferralBonus, findReferrerId } from "@/lib/referral";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const rateLimited = enforceRateLimit(req, "auth_register", 8, 15 * 60 * 1000);
    if (rateLimited) return rateLimited;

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

    const referrerId = await findReferrerId(prisma, referralCode);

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
        await creditReferralBonus(tx, referrerId, created.name || created.email);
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
