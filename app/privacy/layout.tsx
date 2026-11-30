import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি | Privacy Policy",
  description: "পিকআর্নহাব ব্যবহারকারীদের ব্যক্তিগত তথ্য, ছবি ও পেমেন্ট ডেটা সুরক্ষার গোপনীয়তা নীতি।",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
