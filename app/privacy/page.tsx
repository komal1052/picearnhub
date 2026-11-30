"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { useLanguage } from "@/components/LanguageProvider";

export default function PrivacyPage() {
  const { lang, dict } = useLanguage();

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
              {lang === "bn" ? "গোপনীয়তা নীতি (Privacy Policy)" : "Privacy Policy"}
            </h1>
            <p className="text-xs text-brand-muted">
              {lang === "bn"
                ? "পিকআর্নহাব ব্যবহারকারীদের ব্যক্তিগত তথ্যের নিরাপত্তা ও সুরক্ষার অঙ্গীকার।"
                : "Our commitment to protecting your photography community account and payout data."}
            </p>
          </div>

          <div className="space-y-4 text-xs text-brand-muted leading-relaxed">
            <div className="space-y-2">
              <h2 className="font-bold text-sm text-brand-text flex items-center gap-2">
                <Lock className="w-4 h-4 text-brand-green" />
                <span>{lang === "bn" ? "আমরা কোন তথ্য সংগ্রহ করি?" : "Information We Collect"}</span>
              </h2>
              <p>
                {lang === "bn"
                  ? "রেজিস্ট্রেশনের সময় আপনার নাম ও ইমেইল ঠিকানা নেওয়া হয়। বিকাশ/নগদ পেমেন্ট উইথড্র করার জন্য আপনার দেওয়া মোবাইল নম্বরটি কেবল পেমেন্ট পাঠানোর কাজেই ব্যবহৃত হয়।"
                  : "We collect your name and email address for account authentication, along with optional profile bio, location, and payout account details solely to process your reward withdrawals."}
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-brand-border">
              <h2 className="font-bold text-sm text-brand-text flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-purple" />
                <span>{lang === "bn" ? "তথ্যের নিরাপত্তা" : "Data Protection"}</span>
              </h2>
              <p>
                {lang === "bn"
                  ? "পিকআর্নহাব কোনো অবস্থাতেই ব্যবহারকারীর ব্যক্তিগত তথ্য তৃতীয় পক্ষের কাছে বিক্রয় বা শেয়ার করে না।"
                  : "PicEarnHub never sells or shares personal account information with third parties outside essential authentication, storage, and payment verification flows."}
              </p>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
