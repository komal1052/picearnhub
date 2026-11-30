import { prisma } from "@/lib/prisma";
import LeaderboardClient from "@/components/pages/LeaderboardClient";

export const revalidate = 60;

export default async function LeaderboardPage() {
  const users = await prisma.user.findMany({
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
  });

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
