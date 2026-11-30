import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "প্রোফাইল ও ওয়ালেট | Profile",
  robots: { index: false, follow: false },
};

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}
