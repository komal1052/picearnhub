import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "যোগাযোগ ও সাপোর্ট হেল্পলাইন | Contact",
  description:
    "পিকআর্নহাব সংক্রান্ত প্রশ্ন, কনটেস্ট বা বিকাশ/নগদ পেমেন্ট সাপোর্টের জন্য আমাদের অফিসিয়াল WhatsApp (+8801935661052) বা ইমেইলে যোগাযোগ করুন।",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
