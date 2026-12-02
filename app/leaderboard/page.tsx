import type { Metadata } from "next";
import { prisma, withDbRetry } from "@/lib/prisma";
import LeaderboardClient from "@/components/pages/LeaderboardClient";

export const metadata: Metadata = {
  title: "টপ ফটোগ্রাফার ও লিডারবোর্ড | Creator Leaderboard",
  description:
    "পিকআর্নহাবের সেরা ফটোগ্রাফার ও শীর্ষ ভোটপ্রাপ্ত কনটেস্ট ক্রিয়েটরদের লাইভ র‍্যাংকিং ও লিডারবোর্ড দেখুন।",
  alternates: { canonical: "/leaderboard" },
};

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const users = await withDbRetry(() =>
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        avatarUrl: true,
        image: true,
        badge: true,
        location: true,
        photos: {
          where: { status: "APPROVED" },
          select: { voteCount: true },
        },
      },
    })
  );

  const rankedCreators = users
    .map((u) => {
      const totalVotes = u.photos.reduce((sum, p) => sum + (p.voteCount || 0), 0);
      return {
        id: u.id,
        name: u.name || "Photographer",
        avatarUrl: u.avatarUrl || u.image,
        badge: u.badge,
        location: u.location || "Bangladesh",
        totalPhotos: u.photos.length,
        totalVotes,
      };
    })
    .sort((a, b) => b.totalVotes - a.totalVotes);

  return <LeaderboardClient creators={rankedCreators} />;
}
