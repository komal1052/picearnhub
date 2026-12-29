"use client";

import Link from "next/link";
import { ArrowLeft, HelpCircle, Trophy, Wallet, Coins, Sparkles, ShieldCheck, CheckCircle } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { useLanguage } from "@/components/LanguageProvider";

export default function FAQPage() {
  const { lang, dict } = useLanguage();

  const faqs =
    lang === "bn"
      ? [
          {
            q: "পিকআর্নহাবে কীভাবে কনটেস্টে অংশগ্রহণ করব?",
            a: "প্রথমে একটি ফ্রি একাউন্ট খুলুন। এরপর 'ছবি আপলোড করুন' বাটনে ক্লিক করে আপনার তোলা ছবি আপলোড করুন, উপযুক্ত ক্যাটাগরি ও কনটেস্ট বাছাই করে জমা দিন। সাথে সাথে +১৫ পয়েন্ট বোনাস পাবেন।",
            icon: Trophy,
          },
          {
            q: "পুরস্কারের টাকা কীভাবে বিকাশ বা নগদে ক্যাশআউট করব?",
            a: "কনটেস্টে বিজয়ী হলে প্রাইজমানি সরাসরি আপনার ওয়ালেটে জমা হবে। প্রোফাইল পেজে গিয়ে 'টাকা তুলুন' বাটনে ক্লিক করে বিকাশ, নগদ, রকেট বা স্ক্রিল মাধ্যমে রিকোয়েস্ট পাঠাতে পারবেন। সর্বনিম্ন উইথড্র $২.৫০ USD (৳৩০০)।",
            icon: Wallet,
          },
          {
            q: "পয়েন্ট কীভাবে বাড়াব এবং পয়েন্ট দিয়ে কী করা যায়?",
            a: "দৈনিক চেক-ইন +১০ পয়েন্ট, ছবি আপলোড +১৫ পয়েন্ট এবং রেফারেল বোনাস +২৫ পয়েন্ট। পয়েন্ট খরচ করে বিজ্ঞাপন ছাড়াই ভোট ও HD/2K ডাউনলোড আনলক করা যায়।",
            icon: Coins,
          },
          {
            q: "এআই (AI) দিয়ে তৈরি ডিজিটাল আর্ট কি জমা দেওয়া যাবে?",
            a: "হ্যাঁ! Midjourney, DALL-E বা Stable Diffusion দিয়ে তৈরি ছবি জমা দেওয়া যাবে। তবে আপলোডের সময় AI টিক দিয়ে টুলের নাম উল্লেখ করতে হবে।",
            icon: Sparkles,
          },
          {
            q: "ব্লু ভেরিফায়েড টিক এবং ফায়ার ব্যাজ কীভাবে পাব?",
            a: "আপনার ছবিগুলোতে মোট ৫০টি ভোট পূর্ণ হলে ব্লু ভেরিফায়েড ব্যাজ এবং ১০০টি ভোট পূর্ণ হলে ফায়ার ক্রিয়েটর ব্যাজ স্বয়ংক্রিয়ভাবে যুক্ত হবে।",
            icon: CheckCircle,
          },
          {
            q: "ভোট দেওয়ার নিয়ম কী এবং কীভাবে ভোট দেওয়া যায়?",
            a: "যেকোনো ছবির 'ভোট দিন' বাটনে ক্লিক করে ৬ সেকেন্ডের ভেরিফিকেশন সম্পন্ন করে ভোট দিন অথবা ২ পয়েন্ট দিয়ে তাৎক্ষণিক ভোট দিন।",
            icon: ShieldCheck,
          },
        ]
      : [
          {
            q: "How do I participate in a PicEarnHub contest?",
            a: "Create a free account, click 'Upload Photo', select your photograph, pick a category and active contest, and submit. You automatically earn +15 bonus points.",
            icon: Trophy,
          },
          {
            q: "How do I withdraw my prize earnings?",
            a: "Contest prizes are credited directly to your PicEarnHub wallet. Visit your Profile page and click 'Withdraw Earnings' to request payouts via bKash, Nagad, Rocket, or Skrill (minimum $2.50 USD).",
            icon: Wallet,
          },
          {
            q: "How do I earn and spend points?",
            a: "Earn +10 points on daily check-in, +15 per photo upload, +25 per referral, and +50 welcome bonus. Spend points to skip verification ads or unlock 720p clean, 1080p, and 2K downloads.",
            icon: Coins,
          },
          {
            q: "Can I submit AI-generated artwork?",
            a: "Yes, AI artwork is welcome in AI-enabled contests as long as you mark 'AI Generated Art' during upload and specify the tool used.",
            icon: Sparkles,
          },
          {
            q: "How do I unlock Blue Verified and Fire Creator badges?",
            a: "Your account automatically receives the Blue Verified badge at 50 total community votes and the Fire Creator badge at 100 total votes.",
            icon: CheckCircle,
          },
          {
            q: "How does voting verification work?",
            a: "Signed-in users can vote once per contest entry by completing the 6-second sponsor verification or skipping instantly using 2 points.",
            icon: ShieldCheck,
          },
        ];

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader />

      <main className="flex-1 w-full max-w-[1100px] mx-auto px-4 md:px-8 py-8 space-y-8">
        <div className="flex flex-col items-center text-center space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline bg-white px-4 py-1.5 rounded-full border border-brand-border shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{dict.common.backToHome}</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-lavender border border-purple-200 text-brand-purple text-xs font-bold">
            <HelpCircle className="w-4 h-4" />
            <span>{dict.pages.faq.badge}</span>
          </div>

          <h1 className="text-2xl md:text-4xl font-black text-brand-text tracking-tight">
            {dict.pages.faq.title}
          </h1>
          <p className="text-brand-muted text-xs md:text-sm max-w-lg mx-auto">{dict.pages.faq.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faqs.map((faq, index) => {
            const Icon = faq.icon;
            return (
              <div
                key={index}
                className="bg-white border border-brand-border rounded-3xl p-6 space-y-3 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-2xl bg-brand-lavender text-brand-purple flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h2 className="font-bold text-sm text-brand-text leading-snug">{faq.q}</h2>
                </div>
                <p className="text-xs text-brand-muted leading-relaxed pl-12">{faq.a}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-gradient-to-r from-brand-deep to-brand-purple text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md text-center md:text-left">
          <div className="space-y-1">
            <h3 className="text-lg md:text-xl font-bold">{dict.pages.faq.ctaTitle}</h3>
            <p className="text-xs text-purple-100">{dict.pages.faq.ctaDesc}</p>
          </div>
          <a
            href="https://wa.me/8801935661052"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 rounded-full bg-brand-gold text-brand-text font-black text-xs hover:bg-amber-400 transition-colors shrink-0"
          >
            {dict.pages.faq.ctaBtn}
          </a>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
