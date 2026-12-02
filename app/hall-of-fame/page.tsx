import type { Metadata } from "next";
import { prisma, withDbRetry } from "@/lib/prisma";
import HallOfFameClient from "@/components/pages/HallOfFameClient";

export const metadata: Metadata = {
  title: "হল অফ ফেম ও বিজয়ী গ্যালারি | Hall of Fame",
  description:
    "পিকআর্নহাব ফটোগ্রাফি কনটেস্টের পূর্ববর্তী বিজয়ী ফটোগ্রাফার, পুরস্কারজয়ী ছবি এবং প্রাইজমানি আর্কাইভ দেখুন।",
  alternates: { canonical: "/hall-of-fame" },
};

export const dynamic = "force-dynamic";

export default async function HallOfFamePage() {
  const completedContests = await withDbRetry(() =>
    prisma.contest.findMany({
      where: { status: "COMPLETED" },
      orderBy: { endTime: "desc" },
      take: 20,
      include: {
        entries: {
          where: { isWinner: true },
          include: {
            user: {
              select: { id: true, name: true, avatarUrl: true, image: true, badge: true, location: true },
            },
            photo: {
              select: { id: true, title: true, imageUrl: true },
            },
          },
        },
      },
    })
  );

  const serialized = JSON.parse(JSON.stringify(completedContests));
  return <HallOfFameClient completedContests={serialized} />;
}
