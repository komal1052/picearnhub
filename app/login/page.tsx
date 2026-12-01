"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Camera, Sparkles, ShieldCheck, ArrowRight, ArrowLeft, KeyRound, CheckCircle2 } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { useLanguage } from "@/components/LanguageProvider";

function LoginFormContent() {
  const { lang, dict } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref") || "";
  const resetTokenParam = searchParams.get("resetToken") || "";
  const resetEmailParam = searchParams.get("email") || "";

  const [mode, setMode] = useState<"LOGIN" | "REGISTER" | "FORGOT" | "RESET">(
    resetTokenParam ? "RESET" : refCode ? "REGISTER" : "LOGIN"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState(resetEmailParam);
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState(refCode);
  const [resetToken, setResetToken] = useState(resetTokenParam);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (refCode) {
      setReferralCode(refCode);
      try {
        window.localStorage.setItem("picearnhub_ref", refCode);
        document.cookie = `picearnhub_ref=${encodeURIComponent(refCode)}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
      } catch {}
    } else {
      try {
        const savedRef = window.localStorage.getItem("picearnhub_ref") || "";
        if (savedRef) setReferralCode(savedRef);
      } catch {}
    }
  }, [refCode]);

  useEffect(() => {
    if (resetTokenParam) {
      setMode("RESET");
      setResetToken(resetTokenParam);
      if (resetEmailParam) setEmail(resetEmailParam);
    }
  }, [resetTokenParam, resetEmailParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      if (mode === "FORGOT") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || dict.common.networkError);
        } else {
          setSuccessMsg(data.message);
        }
        setLoading(false);
        return;
      }

      if (mode === "RESET") {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, token: resetToken, newPassword: password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || dict.common.networkError);
        } else {
          setSuccessMsg(data.message);
          setPassword("");
          setMode("LOGIN");
        }
        setLoading(false);
        return;
      }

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
        setErrorMsg(
          lang === "bn"
            ? "ইমেইল বা পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।"
            : "Invalid email or password. Please try again."
        );
        setLoading(false);
        return;
      }

      router.push("/profile");
      router.refresh();
    } catch {
      setErrorMsg(dict.common.networkError);
    } finally {
      setLoading(false);
    }
  };

  const heading =
    mode === "REGISTER"
      ? dict.pages.login.titleRegister
      : mode === "FORGOT"
      ? lang === "bn"
        ? "পাসওয়ার্ড পুনরুদ্ধার করুন"
        : "Recover Your Password"
      : mode === "RESET"
      ? lang === "bn"
        ? "নতুন পাসওয়ার্ড সেট করুন"
        : "Set New Password"
      : dict.pages.login.titleLogin;

  return (
    <div className="bg-white border border-brand-border rounded-3xl max-w-md w-full p-7 sm:p-8 space-y-5 shadow-lg">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{dict.common.backToHome}</span>
      </Link>

      <div className="text-center space-y-2">
        <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-brand-deep to-brand-purple text-white shadow-md mb-1">
          {mode === "FORGOT" || mode === "RESET" ? (
            <KeyRound className="w-6 h-6 stroke-[2.3]" />
          ) : (
            <Camera className="w-6 h-6 stroke-[2.3]" />
          )}
        </div>
        <h1 className="text-2xl font-black text-brand-text tracking-tight">{heading}</h1>
        <p className="text-xs text-brand-muted leading-relaxed">{dict.pages.login.subtitle}</p>
      </div>

      {mode === "REGISTER" && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-xs text-amber-900 font-bold">
          <Sparkles className="w-5 h-5 text-brand-gold shrink-0" />
          <span>{dict.modals.auth.bonusNotice}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-brand-green shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {(mode === "LOGIN" || mode === "REGISTER") && (
        <>
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/profile" })}
            className="w-full py-2.5 rounded-full bg-brand-bg hover:bg-brand-lavender border border-brand-border text-brand-text font-bold text-xs transition-colors"
          >
            {dict.pages.login.googleBtn}
          </button>

          <div className="relative flex items-center justify-center">
            <span className="border-t border-brand-border w-full" />
            <span className="bg-white px-3 text-[11px] text-brand-muted font-semibold whitespace-nowrap">
              {dict.pages.login.orEmail}
            </span>
            <span className="border-t border-brand-border w-full" />
          </div>
        </>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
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
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-2.5 text-xs text-brand-text"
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
            className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-2.5 text-xs text-brand-text font-mono"
          />
        </div>

        {mode === "RESET" && (
          <div>
            <label className="text-[11px] font-bold text-brand-muted block mb-1">
              {lang === "bn" ? "রিসেট টোকেন" : "Reset Token"}
            </label>
            <input
              type="text"
              required
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-2.5 text-xs text-brand-text font-mono"
            />
          </div>
        )}

        {mode !== "FORGOT" && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-brand-muted">
                {mode === "RESET"
                  ? lang === "bn"
                    ? "নতুন পাসওয়ার্ড"
                    : "New Password"
                  : dict.modals.auth.passwordLabel}
              </label>
              {mode === "LOGIN" && (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setSuccessMsg(null);
                    setMode("FORGOT");
                  }}
                  className="text-[11px] font-bold text-brand-purple hover:underline"
                >
                  {lang === "bn" ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot password?"}
                </button>
              )}
            </div>
            <input
              type="password"
              required
              minLength={mode === "RESET" || mode === "REGISTER" ? 6 : undefined}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-2.5 text-xs text-brand-text font-mono"
            />
          </div>
        )}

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
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-2.5 text-xs text-brand-text font-mono"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-full bg-brand-purple hover:bg-brand-deep disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
        >
          <span>
            {loading
              ? dict.modals.auth.processing
              : mode === "REGISTER"
              ? dict.modals.auth.registerBtn
              : mode === "FORGOT"
              ? lang === "bn"
                ? "রিসেট রিকোয়েস্ট পাঠান"
                : "Send Reset Request"
              : mode === "RESET"
              ? lang === "bn"
                ? "পাসওয়ার্ড আপডেট করুন"
                : "Update Password"
              : dict.modals.auth.loginBtn}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </form>

      <div className="pt-2 border-t border-brand-border text-center space-y-1.5">
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setSuccessMsg(null);
            setMode(mode === "REGISTER" ? "LOGIN" : mode === "LOGIN" ? "REGISTER" : "LOGIN");
          }}
          className="text-xs text-brand-muted hover:text-brand-purple font-bold transition-colors"
        >
          {mode === "REGISTER"
            ? dict.modals.auth.toLoginPrompt
            : mode === "LOGIN"
            ? dict.modals.auth.toRegisterPrompt
            : dict.modals.auth.toLoginPrompt}
        </button>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-brand-muted pt-1">
        <ShieldCheck className="w-3.5 h-3.5 text-brand-green" />
        <span>{dict.pages.login.secureNotice}</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center p-4 py-10">
        <Suspense fallback={<div className="text-xs text-brand-muted">Loading...</div>}>
          <LoginFormContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
