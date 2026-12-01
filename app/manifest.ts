import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PicEarnHub | ফটোগ্রাফি কনটেস্ট ও আর্নিং প্ল্যাটফর্ম",
    short_name: "PicEarnHub",
    description:
      "পিকআর্নহাবে ছবি আপলোড করুন, কনটেস্টে অংশ নিন এবং নগদ বিকাশ/নগদ প্রাইজমানি জিতে নিন।",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f6fc",
    theme_color: "#6339DF",
    lang: "bn",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
