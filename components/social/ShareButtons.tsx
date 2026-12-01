"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Facebook, Send, Copy, Check, Share2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface ShareButtonsProps {
  photoId?: string;
  photoTitle?: string;
  creatorName?: string;
  customPath?: string;
  customMessage?: string;
}

export default function ShareButtons({
  photoId,
  photoTitle,
  customPath,
  customMessage,
}: ShareButtonsProps) {
  const { lang, dict } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("https://picearnhub.vercel.app");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const shareUrl = `${origin}${customPath || `/photos/${photoId || ""}`}`;

  const shareMessage =
    customMessage
      ? `${customMessage} ${shareUrl}`
      : lang === "bn"
      ? `🔥 পিকআর্নহাবে "${photoTitle || ""}" ছবিতে একটি ভোট দিয়ে বিজয়ী হতে সাহায্য করুন! ${shareUrl}`
      : `🔥 Vote for "${photoTitle || ""}" on PicEarnHub photography contest! ${shareUrl}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const shareToWhatsApp = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`, "_blank", "noopener,noreferrer");
  };

  const shareToFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, "_blank", "noopener,noreferrer");
  };

  const shareToTelegram = () => {
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareMessage)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: photoTitle, text: shareMessage, url: shareUrl });
      } catch {
        // dismissed
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="bg-white border border-brand-border rounded-3xl p-5 space-y-3.5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-brand-text flex items-center gap-1.5">
          <Share2 className="w-4 h-4 text-brand-purple" />
          <span>{dict.pages.photoDetail.shareHeading}</span>
        </span>
        {copied && (
          <span className="text-[11px] text-brand-green font-bold flex items-center gap-1">
            <Check className="w-3.5 h-3.5" /> {dict.pages.photoDetail.copied}
          </span>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={shareToWhatsApp}
          className="py-2.5 px-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={shareToFacebook}
          className="py-2.5 px-3 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <Facebook className="w-4 h-4" />
          <span className="hidden sm:inline">Facebook</span>
        </button>

        <button
          type="button"
          onClick={shareToTelegram}
          className="py-2.5 px-3 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Telegram</span>
        </button>

        <button
          type="button"
          onClick={handleNativeShare}
          className="py-2.5 px-3 rounded-2xl bg-brand-bg hover:bg-brand-lavender text-brand-text border border-brand-border font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          {copied ? <Check className="w-4 h-4 text-brand-green" /> : <Copy className="w-4 h-4" />}
          <span className="hidden sm:inline">{copied ? dict.pages.photoDetail.copied : dict.pages.photoDetail.copyLink}</span>
        </button>
      </div>
    </div>
  );
}
