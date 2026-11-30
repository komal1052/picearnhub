import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PhotoDetailClient from "@/components/pages/PhotoDetailClient";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const photo = await prisma.photo.findUnique({
    where: { id },
    include: { user: { select: { name: true } } },
  });

  if (!photo) return { title: "ছবি পাওয়া যায়নি | PicEarnHub" };

  return {
    title: `${photo.title} - ${photo.user.name || "Creator"} | PicEarnHub`,
    description: `পিকআর্নহাবের লাইভ ফটো কনটেস্টে ${photo.user.name || "Creator"}-এর "${photo.title}" ছবিতে ভোট দিয়ে বিজয়ী হতে সাহায্য করুন।`,
  };
}

export default async function PhotoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const photo = await prisma.photo.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, name: true, avatarUrl: true, image: true, badge: true, location: true },
      },
      variants: true,
    },
  });

  if (!photo) notFound();

  const serializedPhoto = JSON.parse(JSON.stringify(photo));
  return <PhotoDetailClient initialPhoto={serializedPhoto} />;
}
