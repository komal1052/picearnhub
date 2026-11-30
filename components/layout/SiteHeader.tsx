"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Camera,
  Search,
  Bell,
  Star,
  ChevronDown,
  Home as HomeIcon,
  Compass,
  LayoutGrid,
  Users,
  Trophy,
  BarChart3,
  Award,
  Gift,
  User as UserIcon,
  Edit3,
  LogOut,
  Shield,
  Coins,
} from "lucide-react";
import PicEarnLogoMark from "@/components/brand/PicEarnLogoMark";
import { useLanguage } from "@/components/LanguageProvider";
import { formatLocalizedNumber } from "@/lib/formatters";

interface AnnouncementItem {
  id: string;
  title: string;
  badgeTag?: string | null;
}

interface SiteHeaderProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  activeNav?: string;
  onNavSelect?: (nav: string) => void;
  onOpenUpload?: () => void;
  onOpenAuth?: () => void;
  onOpenEditProfile?: () => void;
  announcements?: AnnouncementItem[];
  overridePointsBalance?: number;
}

export default function SiteHeader({
  searchQuery,
  onSearchChange,
  activeNav,
  onNavSelect,
  onOpenUpload,
  onOpenAuth,
  onOpenEditProfile,
  announcements = [],
  overridePointsBalance,
}: SiteHeaderProps) {
  const { lang, setLang, dict } = useLanguage();
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const [localSearch, setLocalSearch] = useState(searchQuery || "");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const user = session?.user as any;
  const pointsBalance =
    overridePointsBalance !== undefined
      ? overridePointsBalance
      : typeof user?.pointsBalance === "number"
      ? user.pointsBalance
      : null;

  const isHome = pathname === "/";

  const handleSearchInput = (val: string) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setLocalSearch(val);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSearchChange) {
      const q = localSearch.trim();
      router.push(q ? `/?q=${encodeURIComponent(q)}` : "/");
    } else {
      document.getElementById("trending-gallery")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleUploadClick = () => {
    if (onOpenUpload) {
      onOpenUpload();
      return;
    }
    if (!user) {
      router.push("/login");
    } else {
      router.push("/?upload=1");
    }
  };

  const handleSignInClick = () => {
    if (onOpenAuth) {
      onOpenAuth();
    } else {
      router.push("/login");
    }
  };

  const navItems = [
    { id: "home", label: dict.nav.home, icon: HomeIcon, href: "/" },
    { id: "explore", label: dict.nav.explore, icon: Compass, href: "/#trending-gallery", homeSection: "trending-gallery" },
    { id: "categories", label: dict.nav.categories, icon: LayoutGrid, href: "/#discovery-strip", homeSection: "discovery-strip" },
    { id: "photographers", label: dict.nav.photographers, icon: Users, href: "/leaderboard" },
    { id: "contests", label: dict.nav.contests, icon: Trophy, href: "/#ongoing-contests", homeSection: "ongoing-contests" },
    { id: "leaderboard", label: dict.nav.leaderboard, icon: BarChart3, href: "/leaderboard" },
    { id: "hall-of-fame", label: dict.nav.winners, icon: Award, href: "/hall-of-fame" },
  ];

  const resolvedActiveNav =
    activeNav ||
    (pathname === "/leaderboard"
      ? "leaderboard"
      : pathname === "/hall-of-fame"
      ? "hall-of-fame"
      : isHome
      ? "home"
      : "");

  return (
    <>
      <div className="sticky top-0 z-40 shadow-sm bg-white">
        {/* ROW 1: Ultra-compact Brand Header (seamless with Row 2) */}
        <header className="bg-white">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-4 md:px-8 h-[52px] flex items-center justify-between gap-2 sm:gap-3 md:gap-5">
            {/* Left: Official PicEarnHub Logo Mark + Wordmark + Tagline */}
            <Link href="/" className="flex items-center gap-1.5 sm:gap-2 shrink-0 group min-w-0">
              <PicEarnLogoMark className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 shrink-0 group-hover:scale-105 transition-transform" />
              <div className="flex flex-col leading-none">
                <span className="text-base sm:text-lg md:text-[21px] font-black tracking-tight text-brand-text whitespace-nowrap">
                  Pic<span className="text-brand-purple">Earn</span>Hub
                </span>
                <span className="text-[10px] text-brand-muted font-semibold mt-0.5 hidden sm:block">
                  {dict.brand.tagline}
                </span>
              </div>
            </Link>

            {/* Center: Search Bar */}
            <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-xl">
              <div className="relative w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted pointer-events-none" />
                <input
                  type="search"
                  value={onSearchChange ? searchQuery || "" : localSearch}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  placeholder={dict.header.searchPlaceholder}
                  aria-label={dict.header.searchPlaceholder}
                  className="w-full h-9 bg-brand-bg border border-brand-border rounded-full pl-10 pr-4 text-xs text-brand-text placeholder-brand-muted focus:bg-white focus:border-brand-purple transition-all"
                />
              </div>
            </form>

            {/* Right: Language Switcher, Bell, Points, Profile */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div
                className="flex items-center p-0.5 rounded-full bg-brand-bg border border-brand-border text-[10px] sm:text-[11px] font-bold"
                role="group"
                aria-label="Language switcher"
              >
                <button
                  type="button"
                  onClick={() => setLang("bn")}
                  className={`px-2 sm:px-2.5 py-1 rounded-full transition-colors ${
                    lang === "bn"
                      ? "bg-brand-purple text-white shadow-xs"
                      : "text-brand-muted hover:text-brand-text"
                  }`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`px-2 sm:px-2.5 py-1 rounded-full transition-colors ${
                    lang === "en"
                      ? "bg-brand-purple text-white shadow-xs"
                      : "text-brand-muted hover:text-brand-text"
                  }`}
                >
                  English
                </button>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setProfileMenuOpen(false);
                  }}
                  aria-label={dict.header.notifications}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-brand-bg hover:bg-brand-lavender border border-brand-border flex items-center justify-center text-brand-text relative transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {announcements.length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-brand-rose absolute top-1.5 right-2 ring-2 ring-white" />
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-brand-border p-3 z-50 space-y-2">
                    <div className="flex items-center justify-between border-b border-brand-border pb-2">
                      <span className="text-xs font-bold text-brand-text">{dict.header.notifications}</span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-[11px] text-brand-muted hover:text-brand-text"
                      >
                        {dict.common.close}
                      </button>
                    </div>
                    {announcements.length === 0 ? (
                      <p className="text-xs text-brand-muted py-3 text-center">{dict.header.noNotifications}</p>
                    ) : (
                      <div className="space-y-2 max-h-56 overflow-y-auto">
                        {announcements.slice(0, 4).map((a) => (
                          <div key={a.id} className="p-2 rounded-xl bg-brand-bg border border-brand-border/70 text-xs">
                            <span className="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded bg-brand-lavender text-brand-purple mb-1">
                              {a.badgeTag || "NOTICE"}
                            </span>
                            <p className="font-semibold text-brand-text leading-snug">{a.title}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {user && pointsBalance !== null && (
                <Link
                  href="/rewards"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-brand-text text-xs font-extrabold hover:bg-amber-100 transition-colors"
                  title={dict.header.rewards}
                >
                  <Star className="w-3.5 h-3.5 text-brand-gold fill-brand-gold" />
                  <span>{formatLocalizedNumber(pointsBalance, lang)}</span>
                </Link>
              )}

              {user ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen((prev) => !prev);
                      setNotifOpen(false);
                    }}
                    className="flex items-center gap-1 p-0.5 pr-1.5 rounded-full border border-brand-border hover:border-brand-purple transition-colors bg-white"
                    aria-label={dict.header.myProfile}
                  >
                    {user.avatarUrl || user.image ? (
                      <img
                        src={user.avatarUrl || user.image}
                        alt={user.name || "User"}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-brand-purple text-white font-bold text-xs flex items-center justify-center">
                        {(user.name || user.email || "U").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <ChevronDown className="w-3.5 h-3.5 text-brand-muted hidden sm:inline" />
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-brand-border p-2 z-50 space-y-1">
                      <div className="px-3 py-2 border-b border-brand-border">
                        <p className="text-xs font-bold text-brand-text truncate">{user.name || "Photographer"}</p>
                        <p className="text-[10px] text-brand-muted truncate font-mono">{user.email}</p>
                        {pointsBalance !== null && (
                          <p className="text-[11px] font-bold text-brand-purple mt-1 flex items-center gap-1">
                            <Coins className="w-3 h-3 text-brand-gold" />
                            {formatLocalizedNumber(pointsBalance, lang)} {dict.header.pointsTag}
                          </p>
                        )}
                      </div>

                      <Link
                        href="/profile"
                        onClick={() => setProfileMenuOpen(false)}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-brand-text hover:bg-brand-bg transition-colors"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-brand-purple" />
                        <span>{dict.header.myProfile}</span>
                      </Link>

                      <Link
                        href="/rewards"
                        onClick={() => setProfileMenuOpen(false)}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-brand-text hover:bg-brand-bg transition-colors"
                      >
                        <Gift className="w-3.5 h-3.5 text-brand-green" />
                        <span>{dict.header.rewards}</span>
                      </Link>

                      {onOpenEditProfile && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onOpenEditProfile();
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-brand-text hover:bg-brand-bg transition-colors text-left"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-brand-blue" />
                          <span>{dict.header.editProfile}</span>
                        </button>
                      )}

                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          onClick={() => setProfileMenuOpen(false)}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-brand-deep hover:bg-brand-lavender transition-colors"
                        >
                          <Shield className="w-3.5 h-3.5" />
                          <span>{dict.header.adminPanel}</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          signOut({ callbackUrl: "/" });
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors text-left"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{dict.header.logout}</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSignInClick}
                  className="px-2.5 sm:px-3.5 py-1.5 rounded-full bg-brand-text hover:bg-brand-deep text-white font-bold text-[11px] sm:text-xs transition-colors shrink-0 whitespace-nowrap"
                >
                  <span className="sm:hidden">{lang === "bn" ? "লগইন" : "Sign In"}</span>
                  <span className="hidden sm:inline">{dict.header.signIn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Search Strip */}
          <div className="md:hidden px-4 pb-2">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-muted pointer-events-none" />
              <input
                type="search"
                value={onSearchChange ? searchQuery || "" : localSearch}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder={dict.header.searchPlaceholder}
                aria-label={dict.header.searchPlaceholder}
                className="w-full h-8 bg-brand-bg border border-brand-border rounded-full pl-9 pr-4 text-xs text-brand-text placeholder-brand-muted focus:bg-white focus:border-brand-purple"
              />
            </form>
          </div>
        </header>

        {/* ROW 2: Tightly attached Deep Purple Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="bg-brand-deep text-white hidden md:block"
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 h-10 flex items-center justify-between gap-2 lg:gap-4">
            <div className="flex items-center gap-0.5 lg:gap-1 overflow-x-auto no-scrollbar text-[11px] lg:text-xs font-bold">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = resolvedActiveNav === item.id;
                const baseCls = `flex items-center gap-1 lg:gap-1.5 px-2.5 lg:px-3 py-1 rounded-full whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-brand-purple text-white shadow-xs"
                    : "text-white/90 hover:bg-white/10 hover:text-white"
                }`;

                if (isHome && item.homeSection) {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavSelect?.(item.id);
                        document.getElementById(item.homeSection!)?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={baseCls}
                    >
                      <Icon className="w-3.5 h-3.5 hidden lg:inline shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                }

                if (isHome && item.id === "home") {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavSelect?.("home");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className={baseCls}
                    >
                      <Icon className="w-3.5 h-3.5 hidden lg:inline shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                }

                return (
                  <Link key={item.id} href={item.href} className={baseCls}>
                    <Icon className="w-3.5 h-3.5 hidden lg:inline shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleUploadClick}
              className="flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-gold hover:bg-amber-400 text-brand-text font-black text-xs shadow-xs transition-transform active:scale-95 shrink-0"
            >
              <Camera className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{dict.header.uploadBtn}</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-brand-border md:hidden"
      >
        <div className="flex items-center justify-around h-16 px-2 relative">
          <Link
            href="/"
            onClick={() => onNavSelect?.("home")}
            className={`flex flex-col items-center justify-center gap-1 w-14 ${
              resolvedActiveNav === "home" ? "text-brand-purple" : "text-brand-muted"
            }`}
          >
            <HomeIcon className="w-5 h-5" />
            <span className="text-[10px] font-bold">{dict.mobileNav.home}</span>
          </Link>

          <Link
            href="/#ongoing-contests"
            onClick={() => onNavSelect?.("contests")}
            className={`flex flex-col items-center justify-center gap-1 w-14 ${
              resolvedActiveNav === "contests" ? "text-brand-purple" : "text-brand-muted"
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[10px] font-bold">{dict.mobileNav.contests}</span>
          </Link>

          <div className="relative -top-4 flex items-center justify-center">
            <button
              type="button"
              onClick={handleUploadClick}
              aria-label={dict.header.uploadBtn}
              className="p-3.5 rounded-full bg-brand-gold text-brand-text flex items-center justify-center shadow-lg border-4 border-white active:scale-95 transition-transform"
            >
              <Camera className="w-6 h-6 stroke-[2.5]" />
            </button>
          </div>

          <Link
            href="/rewards"
            className={`flex flex-col items-center justify-center gap-1 w-14 ${
              pathname === "/rewards" ? "text-brand-purple" : "text-brand-muted"
            }`}
          >
            <Gift className="w-5 h-5" />
            <span className="text-[10px] font-bold">{dict.mobileNav.rewards}</span>
          </Link>

          <Link
            href={user ? "/profile" : "/login"}
            className={`flex flex-col items-center justify-center gap-1 w-14 ${
              pathname === "/profile" || pathname === "/login" ? "text-brand-purple" : "text-brand-muted"
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span className="text-[10px] font-bold">{dict.mobileNav.profile}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
