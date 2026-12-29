import { NextRequest, NextResponse } from "next/server";
import { PaymentMethod } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { notifyWithdrawalAlert } from "@/lib/telegram";

const ALLOWED_GATEWAYS: PaymentMethod[] = ["BKASH", "NAGAD", "ROCKET", "SKRILL", "PAYPAL", "STRIPE"];

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "উইথড্র করতে অনুগ্রহ করে প্রথমে লগইন করুন।" }, { status: 401 });
    }
    const userId = session.user.id;

    const { amount, gateway, accountDetails } = await req.json();
    const numericAmount = Number(amount);

    if (!numericAmount || Number.isNaN(numericAmount) || numericAmount < 2.5) {
      return NextResponse.json({ error: "সর্বনিম্ন উইথড্র পরিমাণ $২.৫০ USD (৳৩০০)।" }, { status: 400 });
    }

    if (!ALLOWED_GATEWAYS.includes(gateway)) {
      return NextResponse.json({ error: "সঠিক পেমেন্ট মেথড নির্বাচন করুন।" }, { status: 400 });
    }

    const cleanDetails = String(accountDetails || "").trim();
    if (!cleanDetails) {
      return NextResponse.json({ error: "অ্যাকাউন্ট নম্বর বা ইমেইল দেওয়া আবশ্যক।" }, { status: 400 });
    }

    const outcome = await prisma.$transaction(async (tx) => {
      const dbUser = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true, walletBalance: true },
      });

      if (!dbUser) {
        throw new Error("USER_NOT_FOUND");
      }

      if (Number(dbUser.walletBalance) < numericAmount) {
        throw new Error("INSUFFICIENT_BALANCE");
      }

      const updatedUser = await tx.user.update({
        where: { id: dbUser.id },
        data: {
          walletBalance: { decrement: numericAmount },
          pendingPayout: { increment: numericAmount },
        },
        select: { walletBalance: true, pendingPayout: true },
      });

      const transaction = await tx.transaction.create({
        data: {
          userId: dbUser.id,
          type: "WITHDRAWAL",
          amount: numericAmount,
          gateway,
          status: "PENDING",
          adminNote: cleanDetails,
        },
      });

      return {
        userName: dbUser.name || "Creator",
        userEmail: dbUser.email,
        walletBalance: Number(updatedUser.walletBalance),
        pendingPayout: Number(updatedUser.pendingPayout),
        transaction: { ...transaction, amount: Number(transaction.amount) },
      };
    });

    notifyWithdrawalAlert({
      userName: outcome.userName,
      userEmail: outcome.userEmail,
      amount: numericAmount.toFixed(2),
      gateway,
      accountDetails: cleanDetails,
      transactionId: outcome.transaction.id,
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: "উইথড্র রিকোয়েস্ট সফলভাবে জমা হয়েছে!",
      walletBalance: outcome.walletBalance,
      pendingPayout: outcome.pendingPayout,
      transaction: outcome.transaction,
    });
  } catch (error: any) {
    if (error?.message === "INSUFFICIENT_BALANCE") {
      return NextResponse.json({ error: "আপনার ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই।" }, { status: 400 });
    }
    if (error?.message === "USER_NOT_FOUND") {
      return NextResponse.json({ error: "ইউজার অ্যাকাউন্ট পাওয়া যায়নি।" }, { status: 404 });
    }
    console.error("Withdraw error:", error);
    return NextResponse.json({ error: "উইথড্র রিকোয়েস্ট প্রক্রিয়াকরণে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
