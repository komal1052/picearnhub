"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { X, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: () => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const { lang, dict } = useLanguage();
  const [mode, setMode] = useState<"LOGIN" | "REGISTER">("REGISTER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedRef = window.localStorage.getItem("picearnhub_ref") || "";
      if (savedRef) setReferralCode(savedRef);
    } catch {}
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      if (mode === "REGISTER") {
        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            password,
            referralCode: referralCode.trim() || undefined,
          }),
        });
        const regData = await regRes.json();
        if (!regRes.ok) {
          setErrorMsg(regData.error || dict.common.networkError);
          setLoading(false);
          return;
        }
        try {
          window.localStorage.removeItem("picearnhub_ref");
          document.cookie = "picearnhub_ref=; path=/; max-age=0";
        } catch {}
      }

      const signInRes = await signIn("credentials", {
        email: email.toLowerCase().trim(),
        password,
        redirect: false,
      });

      if (signInRes?.error) {
        setErrorMsg(dict.common.loginRequired);
        setLoading(false);
        return;
      }

      setName("");
      setEmail("");
      setPassword("");
      onAuthSuccess();
    } catch {
      setErrorMsg(dict.common.networkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === "REGISTER" ? dict.modals.auth.registerHeading : dict.modals.auth.loginHeading}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-brand-border rounded-3xl max-w-sm w-full p-6 text-brand-text space-y-4 shadow-2xl"
      >
        <div className="flex justify-between items-center border-b border-brand-border pb-3">
          <h3 className="font-extrabold text-sm text-brand-purple">
            {mode === "REGISTER" ? dict.modals.auth.registerHeading : dict.modals.auth.loginHeading}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.common.close}
            className="text-brand-muted hover:text-brand-text"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === "REGISTER" && (
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs text-amber-900 font-bold">
            <Sparkles className="w-4 h-4 text-brand-gold shrink-0" />
            <span>{dict.modals.auth.bonusNotice}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "REGISTER" && (
            <div>
              <label className="text-[11px] font-bold text-brand-muted block mb-1">
                {dict.modals.auth.fullNameLabel}
              </label>
              <input
                type="text"
                required
                placeholder={dict.modals.auth.fullNamePlaceholder}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple"
              />
            </div>
          )}

          <div>
            <label className="text-[11px] font-bold text-brand-muted block mb-1">
              {dict.modals.auth.emailLabel}
            </label>
            <input
              type="email"
              required
              placeholder={dict.modals.auth.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple font-mono"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-brand-muted">
                {dict.modals.auth.passwordLabel}
              </label>
              {mode === "LOGIN" && (
                <Link
                  href="/login"
                  onClick={onClose}
                  className="text-[11px] font-bold text-brand-purple hover:underline"
                >
                  {lang === "bn" ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot password?"}
                </Link>
              )}
            </div>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple font-mono"
            />
          </div>

          {mode === "REGISTER" && (
            <div>
              <label className="text-[11px] font-bold text-brand-muted block mb-1">
                {lang === "bn" ? "রেফারেল কোড (ঐচ্ছিক)" : "Referral Code (Optional)"}
              </label>
              <input
                type="text"
                placeholder="e.g. cmwk..."
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple font-mono"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-brand-purple hover:bg-brand-deep disabled:opacity-50 text-white font-bold text-xs transition-colors shadow-sm"
          >
            {loading
              ? dict.modals.auth.processing
              : mode === "REGISTER"
              ? dict.modals.auth.registerBtn
              : dict.modals.auth.loginBtn}
          </button>
        </form>

        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl: "/" })}
          className="w-full py-2.5 rounded-full bg-brand-bg hover:bg-brand-lavender border border-brand-border text-brand-text font-bold text-xs transition-colors"
        >
          {dict.modals.auth.googleBtn}
        </button>

        <div className="pt-2 border-t border-brand-border text-center">
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setMode(mode === "REGISTER" ? "LOGIN" : "REGISTER");
            }}
            className="text-xs text-brand-muted hover:text-brand-purple font-bold transition-colors"
          >
            {mode === "REGISTER" ? dict.modals.auth.toLoginPrompt : dict.modals.auth.toRegisterPrompt}
          </button>
        </div>
      </div>
    </div>
  );
}
