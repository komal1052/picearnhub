import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const withdrawals = await prisma.transaction.findMany({
      where: { type: "WITHDRAWAL" },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    });

    return NextResponse.json({
      payouts: withdrawals.map((w) => ({
        id: w.id,
        userId: w.userId,
        userName: w.user.name || "Photographer",
        userEmail: w.user.email,
        amount: Number(w.amount).toFixed(2),
        gateway: w.gateway,
        status: w.status,
        accountDetails: w.adminNote || w.user.phone || "-",
        referenceId: w.referenceId,
        createdAt: w.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Admin payouts GET error:", error);
    return NextResponse.json({ error: "Failed to load payouts." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন পেমেন্ট অনুমোদন করতে পারবেন।" }, { status: 403 });
    }

    const { transactionId, action, referenceId } = await req.json();

    if (!transactionId || !["APPROVE", "REJECT"].includes(action)) {
      return NextResponse.json({ error: "Invalid request parameters." }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const trx = await tx.transaction.findUnique({
        where: { id: transactionId },
      });

      if (!trx || trx.type !== "WITHDRAWAL" || trx.status !== "PENDING") {
        throw new Error("INVALID_TRANSACTION");
      }

      if (action === "APPROVE") {
        await tx.user.update({
          where: { id: trx.userId },
          data: { pendingPayout: { decrement: trx.amount } },
        });
        return tx.transaction.update({
          where: { id: trx.id },
          data: {
            status: "COMPLETED",
            referenceId: referenceId ? String(referenceId).trim() : "MANUAL_DISBURSED",
          },
        });
      } else {
        await tx.user.update({
          where: { id: trx.userId },
          data: {
            walletBalance: { increment: trx.amount },
            pendingPayout: { decrement: trx.amount },
          },
        });
        return tx.transaction.update({
          where: { id: trx.id },
          data: {
            status: "REJECTED",
            referenceId: referenceId ? String(referenceId).trim() : "REFUNDED",
          },
        });
      }
    });

    return NextResponse.json({
      success: true,
      transaction: { ...updated, amount: Number(updated.amount) },
    });
  } catch (error: any) {
    if (error?.message === "INVALID_TRANSACTION") {
      return NextResponse.json({ error: "এই লেনদেনটি আর পেন্ডিং অবস্থায় নেই।" }, { status: 400 });
    }
    console.error("Admin payouts POST error:", error);
    return NextResponse.json({ error: "অ্যাকশন সম্পন্ন করা যায়নি।" }, { status: 500 });
  }
}
