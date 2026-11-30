import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "রিওয়ার্ড সেন্টার ও পয়েন্টস | Rewards",
  description:
    "দৈনিক চেক-ইন, ছবি আপলোড ও রেফারেল বোনাসের মাধ্যমে পিকআর্নহাব পয়েন্টস অর্জন করুন এবং HD/2K ডাউনলোড ও দ্রুত ভোটিং আনলক করুন।",
  alternates: { canonical: "/rewards" },
};

export default function RewardsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
