import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

export async function POST(req: NextRequest) {
  try {
    const { email, token, newPassword } = await req.json();
    const cleanEmail = String(email || "").toLowerCase().trim();
    const cleanToken = String(token || "").trim();
    const cleanPass = String(newPassword || "");

    if (!cleanEmail || !cleanToken || cleanPass.length < 6) {
      return NextResponse.json(
        { error: "সঠিক রিসেট টোকেন এবং কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।" },
        { status: 400 }
      );
    }

    const identifier = `pwd_reset:${cleanEmail}`;
    const record = await prisma.verificationToken.findUnique({
      where: { identifier_token: { identifier, token: cleanToken } },
    });

    if (!record || record.expires < new Date()) {
      return NextResponse.json(
        { error: "রিসেট লিংকটি অবৈধ অথবা মেয়াদোত্তীর্ণ হয়েছে।" },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { email: cleanEmail },
        data: { password: hashPassword(cleanPass) },
      }),
      prisma.verificationToken.deleteMany({ where: { identifier } }),
    ]);

    return NextResponse.json({
      success: true,
      message: "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "পাসওয়ার্ড রিসেট করা সম্ভব হয়নি।" }, { status: 500 });
  }
}
