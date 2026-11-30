import { prisma } from "@/lib/prisma";
import HallOfFameClient from "@/components/pages/HallOfFameClient";

export const revalidate = 300;

export default async function HallOfFamePage() {
  const completedContests = await prisma.contest.findMany({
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
  });

  const serialized = JSON.parse(JSON.stringify(completedContests));
  return <HallOfFameClient completedContests={serialized} />;
}
