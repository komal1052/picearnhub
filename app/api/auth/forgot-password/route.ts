import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifyPasswordResetAlert } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    const cleanEmail = String(email || "").toLowerCase().trim();
    if (!cleanEmail) {
      return NextResponse.json({ error: "ইমেইল ঠিকানা দেওয়া আবশ্যক।" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
      select: { id: true, email: true },
    });

    if (user) {
      const token = randomBytes(24).toString("hex");
      const identifier = `pwd_reset:${cleanEmail}`;
      const expires = new Date(Date.now() + 15 * 60 * 1000);

      await prisma.verificationToken.deleteMany({ where: { identifier } });
      await prisma.verificationToken.create({
        data: { identifier, token, expires },
      });

      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://picearnhub.vercel.app";
      const resetUrl = `${baseUrl}/login?resetToken=${token}&email=${encodeURIComponent(cleanEmail)}`;
      await notifyPasswordResetAlert({ email: cleanEmail, resetUrl });
    }

    return NextResponse.json({
      success: true,
      message:
        "যদি এই ইমেইলে অ্যাকাউন্ট থাকে, তবে পাসওয়ার্ড রিসেট রিকোয়েস্ট সাপোর্ট টিমের কাছে পাঠানো হয়েছে। সাহায্য পেতে সাপোর্টে যোগাযোগ করুন।",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "রিকোয়েস্ট প্রক্রিয়াকরণে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
