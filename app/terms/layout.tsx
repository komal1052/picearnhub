import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ব্যবহারের শর্তাবলী | Terms of Service",
  description: "পিকআর্নহাব ফটোগ্রাফি কনটেস্ট প্ল্যাটফর্মের কপিরাইট, ফেয়ার ভোটিং ও প্রাইজমানি উইথড্র নীতিমালা।",
  alternates: { canonical: "/terms" },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
