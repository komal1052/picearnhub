import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://picearnhub.vercel.app";

  // 1. Static high-priority pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/hall-of-fame`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/leaderboard`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/rewards`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  // 2. Dynamic database photos & creator portfolios
  let photoRoutes: MetadataRoute.Sitemap = [];
  let creatorRoutes: MetadataRoute.Sitemap = [];
  try {
    const [photos, creators] = await Promise.all([
      prisma.photo.findMany({
        where: { status: "APPROVED" },
        select: { id: true, imageUrl: true, updatedAt: true },
        take: 1000,
        orderBy: { updatedAt: "desc" },
      }),
      prisma.user.findMany({
        where: { photos: { some: { status: "APPROVED" } } },
        select: { id: true, updatedAt: true },
        take: 500,
      }),
    ]);

    photoRoutes = photos.map((p) => {
      const img = p.imageUrl?.startsWith("http")
        ? p.imageUrl
        : p.imageUrl?.startsWith("/")
        ? `${baseUrl}${p.imageUrl}`
        : undefined;
      return {
        url: `${baseUrl}/photos/${p.id}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
        images: img ? [img] : undefined,
      };
    });

    creatorRoutes = creators.map((c) => ({
      url: `${baseUrl}/creators/${c.id}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));
  } catch {
    photoRoutes = [];
    creatorRoutes = [];
  }

  return [...staticRoutes, ...photoRoutes, ...creatorRoutes];
}