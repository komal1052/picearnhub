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

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://picearnhub.vercel.app";
  const title = `${photo.title} - ${photo.user.name || "Creator"} | PicEarnHub`;
  const description = `পিকআর্নহাবের লাইভ ফটো কনটেস্টে ${photo.user.name || "Creator"}-এর "${photo.title}" ছবিতে ভোট দিয়ে বিজয়ী হতে সাহায্য করুন।`;
  const ogImage = photo.imageUrl?.startsWith("http") ? photo.imageUrl : `${siteUrl}/logo.png`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${siteUrl}/photos/${photo.id}`,
      type: "article",
      images: [{ url: ogImage, alt: photo.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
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

  const updatedView = await prisma.photo
    .update({
      where: { id: photo.id },
      data: { viewCount: { increment: 1 } },
      select: { viewCount: true },
    })
    .catch(() => null);

  const serializedPhoto = JSON.parse(
    JSON.stringify({
      ...photo,
      viewCount: updatedView?.viewCount ?? photo.viewCount,
    })
  );
  return <PhotoDetailClient initialPhoto={serializedPhoto} />;
}
