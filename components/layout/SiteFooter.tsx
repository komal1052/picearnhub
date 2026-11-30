"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export default function SiteFooter() {
  const { dict } = useLanguage();

  return (
    <footer className="border-t border-brand-border bg-white/80 mt-6 mb-16 md:mb-0">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-brand-muted font-semibold">
        <span>
          © {new Date().getFullYear()} PicEarnHub • {dict.brand.tagline}
        </span>

        <nav aria-label="Footer links" className="flex flex-wrap items-center gap-4">
          <Link href="/faq" className="hover:text-brand-purple transition-colors">
            {dict.footer.faq}
          </Link>
          <Link href="/contact" className="hover:text-brand-purple transition-colors">
            {dict.footer.contact}
          </Link>
          <Link href="/terms" className="hover:text-brand-purple transition-colors">
            {dict.footer.terms}
          </Link>
          <Link href="/privacy" className="hover:text-brand-purple transition-colors">
            {dict.footer.privacy}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
