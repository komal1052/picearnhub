import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PhotoDetailClient from "@/components/pages/PhotoDetailClient";

function resolveAbsoluteImageUrl(imageUrl: string | null | undefined, siteUrl: string): string {
  if (imageUrl?.startsWith("http")) return imageUrl;
  if (imageUrl?.startsWith("/")) return `${siteUrl}${imageUrl}`;
  return `${siteUrl}/logo.png`;
}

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
  const ogImage = resolveAbsoluteImageUrl(photo.imageUrl, siteUrl);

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

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://picearnhub.vercel.app";
  const viewCount = updatedView?.viewCount ?? photo.viewCount;
  const serializedPhoto = JSON.parse(
    JSON.stringify({
      ...photo,
      viewCount,
    })
  );

  const imageUrlForSchema = resolveAbsoluteImageUrl(photo.imageUrl, siteUrl);

  const photoStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ImageObject",
        "@id": `${siteUrl}/photos/${photo.id}#image`,
        name: photo.title,
        description:
          photo.description ||
          `${photo.title} — ${photo.category} photograph by ${photo.user.name || "Creator"} on PicEarnHub.`,
        contentUrl: imageUrlForSchema,
        url: `${siteUrl}/photos/${photo.id}`,
        datePublished: photo.createdAt.toISOString(),
        dateModified: photo.updatedAt.toISOString(),
        creator: {
          "@type": "Person",
          name: photo.user.name || "Creator",
        },
        publisher: { "@id": `${siteUrl}/#organization` },
        interactionStatistic: [
          {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/LikeAction",
            userInteractionCount: photo.voteCount,
          },
          {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/ViewAction",
            userInteractionCount: viewCount,
          },
          {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/DownloadAction",
            userInteractionCount: photo.downloadCount,
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PicEarnHub", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: photo.title,
            item: `${siteUrl}/photos/${photo.id}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(photoStructuredData) }}
      />
      <PhotoDetailClient initialPhoto={serializedPhoto} />
    </>
  );
}
