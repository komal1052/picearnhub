import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isEmailConfigured, sendPasswordResetEmail } from "@/lib/email";
import { notifyPasswordResetAlert } from "@/lib/telegram";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const rateLimited = enforceRateLimit(req, "auth_forgot_password", 5, 15 * 60 * 1000);
    if (rateLimited) return rateLimited;

    const { email } = await req.json();
    const cleanEmail = String(email || "").toLowerCase().trim();
    if (!cleanEmail) {
      return NextResponse.json({ error: "ইমেইল ঠিকানা দেওয়া আবশ্যক।" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
      select: { id: true, email: true, name: true },
    });

    const emailConfigured = isEmailConfigured();
    let emailDelivered = false;

    if (user) {
      const token = randomBytes(24).toString("hex");
      const identifier = `pwd_reset:${cleanEmail}`;
      const expires = new Date(Date.now() + 15 * 60 * 1000);

      await prisma.verificationToken.deleteMany({ where: { identifier } });
      await prisma.verificationToken.create({
        data: { identifier, token, expires },
      });

      const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin || "https://picearnhub.vercel.app";
      const resetUrl = `${baseUrl}/login?resetToken=${token}&email=${encodeURIComponent(cleanEmail)}`;

      if (emailConfigured) {
        const result = await sendPasswordResetEmail({
          to: cleanEmail,
          name: user.name,
          resetUrl,
        });
        emailDelivered = result.sent;
      }

      if (!emailDelivered) {
        await notifyPasswordResetAlert({ email: cleanEmail, resetUrl });
      }
    }

    return NextResponse.json({
      success: true,
      emailConfigured,
      message: emailConfigured
        ? "যদি এই ইমেইলে অ্যাকাউন্ট থাকে, তবে আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে। ইনবক্স বা স্প্যাম ফোল্ডার চেক করুন।"
        : "যদি এই ইমেইলে অ্যাকাউন্ট থাকে, তবে পাসওয়ার্ড রিসেট রিকোয়েস্ট সাপোর্ট টিমের কাছে পাঠানো হয়েছে। সাহায্য পেতে WhatsApp (+8801935661052)-এ যোগাযোগ করুন।",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "রিকোয়েস্ট প্রক্রিয়াকরণে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
