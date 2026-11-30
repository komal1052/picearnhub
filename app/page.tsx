import { prisma } from "@/lib/prisma";
import HomeExperience from "@/components/HomeExperience";

export const revalidate = 0;

export default async function HomePage() {
  const [contests, photos, announcements, payoutProofs] = await Promise.all([
    prisma.contest.findMany({
      where: { status: "ACTIVE" },
      orderBy: { endTime: "asc" },
      include: {
        _count: {
          select: { entries: true },
        },
      },
    }),
    prisma.photo.findMany({
      where: { status: "APPROVED" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            image: true,
            badge: true,
            location: true,
          },
        },
        variants: true,
      },
      orderBy: { voteCount: "desc" },
    }),
    prisma.announcement.findMany({
      where: { isActive: true },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
      take: 12,
    }),
    prisma.payoutProof.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const serializedContests = JSON.parse(JSON.stringify(contests));
  const serializedPhotos = JSON.parse(JSON.stringify(photos));
  const serializedAnnouncements = JSON.parse(JSON.stringify(announcements));
  const serializedProofs = JSON.parse(JSON.stringify(payoutProofs));

  return (
    <main className="min-h-screen bg-brand-bg text-brand-text">
      <HomeExperience
        contests={serializedContests}
        photos={serializedPhotos}
        announcements={serializedAnnouncements}
        payoutProofs={serializedProofs}
        winnerPhoto={serializedPhotos[0] || null}
      />
    </main>
  );
}
