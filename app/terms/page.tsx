"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { useLanguage } from "@/components/LanguageProvider";

export default function TermsPage() {
  const { lang, dict } = useLanguage();

  const rules =
    lang === "bn"
      ? [
          {
            title: "১. ছবির কপিরাইট ও মালিকানা",
            desc: "প্ল্যাটফর্মে আপলোডকৃত যেকোনো ছবির কপিরাইট সম্পূর্ণভাবে আপলোডকারী ফটোগ্রাফারের থাকবে। অন্যের ছবি কপি করে জমা দেওয়া সম্পূর্ণ নিষিদ্ধ।",
          },
          {
            title: "২. ফেয়ার ভোটিং ও বট ব্যবহার নিষিদ্ধ",
            desc: "কনটেস্টে ফেয়ার প্লে বজায় রাখতে কোনো ধরনের অটো-ক্লিকার, ভিপিএন বা স্ক্রিপ্ট ব্যবহার করে ভোট দেওয়া নিষিদ্ধ।",
          },
          {
            title: "৩. প্রাইজমানি ও উইথড্র পলিসি",
            desc: "কনটেস্টে বিজয়ী হলে প্রাইজমানি সরাসরি ওয়ালেটে জমা হবে। সর্বনিম্ন $২.৫০ USD (৳৩০০) বিকাশ, নগদ, রকেট বা স্ক্রিলে উইথড্র করা যাবে।",
          },
          {
            title: "৪. এআই (AI) আর্ট সংক্রান্ত নীতিমালা",
            desc: "কৃত্রিম বুদ্ধিমত্তা দিয়ে তৈরি ছবি অবশ্যই আপলোড করার সময় AI Art হিসেবে চিহ্নিত করতে হবে।",
          },
          {
            title: "৫. আপত্তিকর কনটেন্ট নিষিদ্ধকরণ",
            desc: "যেকোনো ধরনের সহিংস বা ক্ষতিকর ছবি মডারেশনের মাধ্যমে অপসারণ করা হবে।",
          },
        ]
      : [
          {
            title: "1. Photo Copyright & Ownership",
            desc: "Photographers retain full copyright to their uploaded photographs. Submitting stolen or unauthorized third-party photos is strictly prohibited.",
          },
          {
            title: "2. Fair Voting Policy",
            desc: "Automated bots, scripts, and duplicate-account manipulation are prohibited and subject to disqualification.",
          },
          {
            title: "3. Prize Money & Withdrawals",
            desc: "Contest winnings are credited to your PicEarnHub wallet. Minimum withdrawal is $2.50 USD via bKash, Nagad, Rocket, or Skrill after admin verification.",
          },
          {
            title: "4. AI-Generated Artwork Disclosure",
            desc: "AI-generated images must be accurately tagged as AI Generated during submission along with the tool used.",
          },
          {
            title: "5. Content Moderation",
            desc: "Unsafe, abusive, or policy-violating uploads are removed and may result in account suspension.",
          },
        ];

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader />

      <main className="flex-1 w-full max-w-[900px] mx-auto px-4 md:px-8 py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline bg-white px-4 py-1.5 rounded-full border border-brand-border shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{dict.common.backToHome}</span>
        </Link>

        <div className="bg-white border border-brand-border rounded-3xl p-6 md:p-10 space-y-6 shadow-sm">
          <div className="border-b border-brand-border pb-4 space-y-1">
            <h1 className="text-2xl md:text-3xl font-black text-brand-text">
              {lang === "bn" ? "ব্যবহারের সাধারণ নিয়মাবলী ও শর্তাবলী" : "Terms of Service"}
            </h1>
            <p className="text-xs text-brand-muted">
              {lang === "bn" ? "সর্বশেষ হালনাগাদ: নভেম্বর ২০২৬" : "Last updated: November 2026"}
            </p>
          </div>

          <div className="space-y-4">
            {rules.map((rule, idx) => (
              <div key={idx} className="space-y-1.5 p-4 rounded-2xl bg-brand-bg border border-brand-border">
                <h2 className="font-bold text-sm text-brand-text flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-purple shrink-0" />
                  <span>{rule.title}</span>
                </h2>
                <p className="text-xs text-brand-muted leading-relaxed pl-6">{rule.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
