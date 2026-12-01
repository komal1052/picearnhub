import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CreatorProfileClient from "@/components/pages/CreatorProfileClient";

export const revalidate = 60;

function resolvePublicImage(url: string | null | undefined, siteUrl: string): string {
  if (url?.startsWith("http")) return url;
  if (url?.startsWith("/")) return `${siteUrl}${url}`;
  return `${siteUrl}/logo.png`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const creator = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      bio: true,
      location: true,
      avatarUrl: true,
      image: true,
      _count: { select: { photos: { where: { status: "APPROVED" } } } },
    },
  });

  if (!creator) return { title: "ফটোগ্রাফার পাওয়া যায়নি | PicEarnHub" };

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://picearnhub.vercel.app";
  const displayName = creator.name || "Photographer";
  const title = `${displayName} — ফটোগ্রাফি পোর্টফোলিও`;
  const description =
    creator.bio ||
    `${displayName} (${creator.location || "Bangladesh"})-এর ${creator._count.photos}টি নির্বাচিত ছবি দেখুন ও PicEarnHub কনটেস্টে ভোট দিন।`;
  const ogImage = resolvePublicImage(creator.avatarUrl || creator.image, siteUrl);

  return {
    title,
    description,
    alternates: { canonical: `/creators/${creator.id}` },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/creators/${creator.id}`,
      type: "profile",
      images: [{ url: ogImage, alt: displayName }],
    },
  };
}

export default async function CreatorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const creator = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      image: true,
      badge: true,
      location: true,
      bio: true,
      createdAt: true,
      photos: {
        where: { status: "APPROVED" },
        orderBy: [{ voteCount: "desc" }, { createdAt: "desc" }],
        select: {
          id: true,
          title: true,
          imageUrl: true,
          category: true,
          aspectRatio: true,
          voteCount: true,
          viewCount: true,
          downloadCount: true,
          isAiGenerated: true,
          createdAt: true,
        },
      },
    },
  });

  if (!creator) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://picearnhub.vercel.app";
  const displayName = creator.name || "Photographer";
  const totalVotes = creator.photos.reduce((sum, p) => sum + (p.voteCount || 0), 0);
  const totalViews = creator.photos.reduce((sum, p) => sum + (p.viewCount || 0), 0);

  const profileStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        mainEntity: {
          "@type": "Person",
          name: displayName,
          description: creator.bio || undefined,
          homeLocation: creator.location || "Bangladesh",
          image: resolvePublicImage(creator.avatarUrl || creator.image, siteUrl),
          url: `${siteUrl}/creators/${creator.id}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PicEarnHub", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Leaderboard", item: `${siteUrl}/leaderboard` },
          {
            "@type": "ListItem",
            position: 3,
            name: displayName,
            item: `${siteUrl}/creators/${creator.id}`,
          },
        ],
      },
    ],
  };

  const serializedCreator = JSON.parse(
    JSON.stringify({
      ...creator,
      avatarUrl: creator.avatarUrl || creator.image,
      totalVotes,
      totalViews,
    })
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileStructuredData) }}
      />
      <CreatorProfileClient creator={serializedCreator} />
    </>
  );
}
