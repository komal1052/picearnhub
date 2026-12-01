import { PrismaClient } from "@prisma/client";

type DbClient = Pick<PrismaClient, "user" | "pointTransaction">;

export async function findReferrerId(
  db: DbClient,
  referralCode?: string | null,
  excludeUserId?: string
): Promise<string | null> {
  const cleanCode = typeof referralCode === "string" ? referralCode.trim() : "";
  if (!cleanCode) return null;

  const referrer = await db.user.findUnique({
    where: { referralCode: cleanCode },
    select: { id: true },
  });

  if (!referrer || (excludeUserId && referrer.id === excludeUserId)) {
    return null;
  }
  return referrer.id;
}

export async function creditReferralBonus(
  db: DbClient,
  referrerId: string,
  invitedLabel: string
): Promise<void> {
  await db.user.update({
    where: { id: referrerId },
    data: { pointsBalance: { increment: 25 } },
  });
  await db.pointTransaction.create({
    data: {
      userId: referrerId,
      amount: 25,
      reason: "REFERRAL_BONUS",
      description: `Referral bonus for inviting ${invitedLabel}`,
    },
  });
}
