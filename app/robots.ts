import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://picearnhub.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/profile", "/login"],
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "Google-Extended",
          "PerplexityBot",
          "ClaudeBot",
          "Applebot-Extended",
        ],
        allow: [
          "/",
          "/photos/",
          "/creators/",
          "/hall-of-fame",
          "/leaderboard",
          "/rewards",
          "/faq",
          "/contact",
          "/terms",
          "/privacy",
          "/llms.txt",
        ],
        disallow: ["/admin/", "/api/", "/profile", "/login"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
