"use client";

import Link from "next/link";
import { BarChart3, Gift, Wallet, Camera, User as UserIcon, MoreHorizontal, Zap } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function QuickAccessPanel() {
  const { dict } = useLanguage();

  const items = [
    {
      label: dict.quickAccess.leaderboard,
      icon: BarChart3,
      color: "text-brand-purple",
      bg: "bg-brand-lavender",
      href: "/leaderboard",
    },
    {
      label: dict.quickAccess.rewards,
      icon: Gift,
      color: "text-brand-green",
      bg: "bg-emerald-50",
      href: "/rewards",
    },
    {
      label: dict.quickAccess.wallet,
      icon: Wallet,
      color: "text-amber-600",
      bg: "bg-amber-50",
      href: "/profile#wallet",
    },
    {
      label: dict.quickAccess.myPhotos,
      icon: Camera,
      color: "text-brand-rose",
      bg: "bg-rose-50",
      href: "/profile#my-photos",
    },
    {
      label: dict.quickAccess.profile,
      icon: UserIcon,
      color: "text-brand-blue",
      bg: "bg-sky-50",
      href: "/profile",
    },
    {
      label: dict.quickAccess.more,
      icon: MoreHorizontal,
      color: "text-brand-muted",
      bg: "bg-slate-100",
      href: "/faq",
    },
  ];

  return (
    <div className="space-y-3.5">
      <h2 className="text-base md:text-lg font-black text-brand-text flex items-center gap-2">
        <Zap className="w-5 h-5 text-brand-purple" />
        <span>{dict.quickAccess.heading}</span>
      </h2>

      <div className="grid grid-cols-3 gap-2.5 bg-white p-4 rounded-3xl border border-brand-border shadow-sm">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex flex-col items-center justify-center p-3 rounded-2xl border border-brand-border/80 hover:border-brand-purple/40 hover:bg-brand-bg/70 bg-white transition-all text-center gap-1.5 group"
            >
              <div
                className={`w-9 h-9 rounded-xl ${item.bg} flex items-center justify-center ${item.color} group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="text-[11px] font-bold text-brand-text leading-tight line-clamp-1">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
