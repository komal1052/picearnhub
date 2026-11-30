"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, MessageCircle, MapPin, Send, CheckCircle2 } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { useLanguage } from "@/components/LanguageProvider";

export default function ContactPage() {
  const { dict } = useLanguage();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setErrorMsg(null);
    setSent(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, message }),
      });
      const data = await res.json();
      if (res.ok) {
        setSent(true);
        setName("");
        setContact("");
        setMessage("");
      } else {
        setErrorMsg(data.error || dict.common.networkError);
      }
    } catch {
      setErrorMsg(dict.common.networkError);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader />

      <main className="flex-1 w-full max-w-[1000px] mx-auto px-4 md:px-8 py-8 space-y-8">
        <div className="flex flex-col items-center text-center space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline bg-white px-4 py-1.5 rounded-full border border-brand-border shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{dict.common.backToHome}</span>
          </Link>

          <h1 className="text-2xl md:text-4xl font-black text-brand-text tracking-tight">
            {dict.pages.contact.title}
          </h1>
          <p className="text-brand-muted text-xs md:text-sm max-w-md mx-auto">
            {dict.pages.contact.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-brand-border rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-base font-bold text-brand-text border-b border-brand-border pb-3">
              {dict.pages.contact.channelsTitle}
            </h2>

            <a
              href="https://wa.me/8801935661052"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-green text-white flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-900 block">
                  {dict.pages.contact.whatsappLabel}
                </span>
                <span className="text-[11px] text-emerald-800 font-mono block">+8801935661052</span>
                <span className="text-[11px] text-emerald-700">{dict.pages.contact.whatsappDesc}</span>
              </div>
            </a>

            <a
              href="mailto:picearnhub@gmail.com"
              className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-brand-bg hover:bg-brand-lavender border border-brand-border transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-purple text-white flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-brand-text block">
                  {dict.pages.contact.emailLabel}
                </span>
                <span className="text-[11px] text-brand-muted font-mono">picearnhub@gmail.com</span>
              </div>
            </a>

            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-brand-bg border border-brand-border">
              <div className="w-10 h-10 rounded-xl bg-brand-gold text-brand-text flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-brand-text block">
                  {dict.pages.contact.locationLabel}
                </span>
                <span className="text-[11px] text-brand-muted">{dict.pages.contact.locationValue}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-brand-border rounded-3xl p-6 md:p-8 space-y-4 shadow-sm">
            <h2 className="text-base font-bold text-brand-text border-b border-brand-border pb-3">
              {dict.pages.contact.formTitle}
            </h2>

            {sent && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-green shrink-0" />
                <span>{dict.pages.contact.sentAlert}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-bold text-brand-muted block mb-1">
                  {dict.pages.contact.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2 text-xs text-brand-text"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-brand-muted block mb-1">
                  {dict.pages.contact.contactLabel}
                </label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full bg-brand-bg border border-brand-border rounded-xl px-3.5 py-2 text-xs text-brand-text font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-brand-muted block mb-1">
                  {dict.pages.contact.messageLabel}
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-brand-bg border border-brand-border rounded-xl p-3 text-xs text-brand-text resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full py-2.5 rounded-full bg-brand-purple hover:bg-brand-deep disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? dict.common.loading : dict.pages.contact.sendBtn}</span>
              </button>
            </form>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
