import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "সাধারণ জিজ্ঞাসা ও নিয়মাবলী (FAQ)",
  description:
    "পিকআর্নহাব কনটেস্টে অংশগ্রহণ, বিকাশ ও নগদে প্রাইজমানি উইথড্র, রিওয়ার্ড পয়েন্ট, এআই আর্ট নীতিমালা ও ভোটিং সংক্রান্ত সকল প্রশ্নের উত্তর।",
  alternates: { canonical: "/faq" },
};

const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "পিকআর্নহাবে কীভাবে কনটেস্টে অংশগ্রহণ করব?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "প্রথমে একটি ফ্রি একাউন্ট খুলুন। এরপর 'ছবি আপলোড করুন' বাটনে ক্লিক করে আপনার তোলা ছবি আপলোড করুন, উপযুক্ত ক্যাটাগরি ও কনটেস্ট বাছাই করে জমা দিন। সাথে সাথে +১৫ পয়েন্ট বোনাস পাবেন।",
      },
    },
    {
      "@type": "Question",
      name: "পুরস্কারের টাকা কীভাবে বিকাশ বা নগদে ক্যাশআউট করব?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "কনটেস্টে বিজয়ী হলে প্রাইজমানি সরাসরি আপনার ওয়ালেটে জমা হবে। প্রোফাইল পেজে গিয়ে 'টাকা তুলুন' বাটনে ক্লিক করে বিকাশ, নগদ, রকেট বা স্ক্রিল মাধ্যমে রিকোয়েস্ট পাঠাতে পারবেন। সর্বনিম্ন উইথড্র $১০ USD।",
      },
    },
    {
      "@type": "Question",
      name: "পয়েন্ট কীভাবে বাড়াব এবং পয়েন্ট দিয়ে কী করা যায়?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "দৈনিক চেক-ইন +১০ পয়েন্ট, ছবি আপলোড +১৫ পয়েন্ট এবং রেফারেল বোনাস +২৫ পয়েন্ট। পয়েন্ট খরচ করে বিজ্ঞাপন ছাড়াই ভোট ও HD/2K ডাউনলোড আনলক করা যায়।",
      },
    },
    {
      "@type": "Question",
      name: "এআই (AI) দিয়ে তৈরি ডিজিটাল আর্ট কি জমা দেওয়া যাবে?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "হ্যাঁ! Midjourney, DALL-E বা Stable Diffusion দিয়ে তৈরি ছবি জমা দেওয়া যাবে। তবে আপলোডের সময় AI টিক দিয়ে টুলের নাম উল্লেখ করতে হবে।",
      },
    },
    {
      "@type": "Question",
      name: "ব্লু ভেরিফায়েড টিক এবং ফায়ার ব্যাজ কীভাবে পাব?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "আপনার ছবিগুলোতে মোট ৫০টি ভোট পূর্ণ হলে ব্লু ভেরিফায়েড ব্যাজ এবং ১০০টি ভোট পূর্ণ হলে ফায়ার ক্রিয়েটর ব্যাজ স্বয়ংক্রিয়ভাবে যুক্ত হবে।",
      },
    },
    {
      "@type": "Question",
      name: "ভোট দেওয়ার নিয়ম কী এবং কীভাবে ভোট দেওয়া যায়?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "যেকোনো ছবির 'ভোট দিন' বাটনে ক্লিক করে ৬ সেকেন্ডের ভেরিফিকেশন সম্পন্ন করে ভোট দিন অথবা ২ পয়েন্ট দিয়ে তাৎক্ষণিক ভোট দিন।",
      },
    },
  ],
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />
      {children}
    </>
  );
}
