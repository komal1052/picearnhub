# PicEarnHub – Complete Technical Project Audit (`PROJECT_AUDIT.md`)

**Audit Date:** 2026-11-29  
**Repository:** `c:\Users\baha4\picearnhub` (`komal1052/picearnhub`, branch `main`)  
**Vercel Deployment:** `picearnhub` (`prj_FsyD77hhomGaGJMxUTql9unjHWDG`, team `komol`, latest production commit `2fb357f`)  
**Scope:** Read-only Phase 0 inspection of the entire codebase prior to any UI/UX or engineering changes.

---

## 1. Technology Stack & Versions

| Layer | Technology | Version / Details | Evidence |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router) + React | `next ^16.4.6`, `react ^19.0.0`, `react-dom ^19.0.0` | `package.json`, `app/` |
| **Language** | TypeScript (strict mode off) + JSX/TSX | `typescript ^5.7.2`, `"strict": false` | `tsconfig.json` |
| **Styling** | Tailwind CSS + PostCSS + Lucide Icons + Framer Motion | `tailwindcss ^3.4.16`, `lucide-react ^0.468.0`, `framer-motion ^11.15.0` | `package.json`, `tailwind.config.ts`, `app/globals.css` |
| **Typography** | Google Font `Hind_Siliguri` (`400, 500, 600, 700`, subsets `bengali`, `latin`) | Loaded via `next/font/google` (`--font-hind-siliguri`) | `app/layout.tsx`, `tailwind.config.ts` |
| **Backend Runtime** | Next.js Route Handlers (`app/api/**`) & React Server Components | Node `26.x` on Vercel, Next.js App Router | `app/api/**`, Vercel project config |
| **ORM & Database** | Prisma ORM + PostgreSQL | `prisma ^6.1.0`, `@prisma/client ^6.1.0`, `provider = "postgresql"` | `prisma/schema.prisma`, `lib/prisma.ts` |
| **Authentication** | Auth.js / NextAuth v5 beta (Google OAuth + PrismaAdapter) + custom email/password API routes | `next-auth ^5.0.0-beta.25`, `@auth/prisma-adapter ^2.7.4` | `auth.ts`, `app/api/auth/**` |
| **Installed-but-Unused Packages** | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `ioredis`, `sharp` | Declared in `package.json`; not currently imported in `app/` or `lib/` | `package.json`, `next.config.mjs` |
| **Notifications** | Telegram Bot API (fetch) | `sendTelegramAlert`, `notifyPhotoUploadAlert`, `notifyWithdrawalAlert`, `notifyContestWinnerAlert` | `lib/telegram.ts` |
| **Monetization / Ads** | Adsterra (Social Bar script, 300×250 iframe banner, Direct Link URL) | `components/SocialBar.tsx`, `components/ads/AdSlot.tsx`, `public/ad-300x250.html`, `HomeExperience.tsx` | See Section 4 |
| **Hosting** | Vercel (`nextjs`) | Production URL: `https://picearnhub.vercel.app` | Vercel project metadata |

---

## 2. Folder Structure & Entry Points

- `app/layout.tsx` — Root layout (`<html lang="bn">`), `Hind_Siliguri` font, SEO metadata, JSON-LD `Organization` & `WebSite` schema.
- `app/page.tsx` — Homepage Server Component (`revalidate = 0`), fetches `ACTIVE` contests, `APPROVED` photos (with `user` and `variants`), active `announcements`, and recent `payoutProofs`, and renders `<HomeExperience />`.
- `app/globals.css` — Tailwind layers, body background `#f7f6fc`, glow utilities (`.glow-rose`, `.glow-amber`, `.glow-blue`, `.glow-purple`), `.no-scrollbar`.
- `app/admin/page.tsx` — Client-side Admin Dashboard (Contests, Payouts, Notices, Payment Proofs).
- `app/profile/page.tsx` — Client-side User Profile & Withdraw modal.
- `app/rewards/page.tsx` — Client-side Rewards Center (Daily check-in, referral link, points guide).
- `app/leaderboard/page.tsx` — Server-rendered Creator Leaderboard.
- `app/hall-of-fame/page.tsx` — Server-rendered Completed Contest Winners archive.
- `app/photos/[id]/page.tsx` — Server-rendered Photo Detail page with `<ShareButtons />`.
- `app/login/page.tsx` — Client-side Login/Register page.
- `app/faq/page.tsx`, `app/contact/page.tsx`, `app/terms/page.tsx`, `app/privacy/page.tsx` — Info/support/legal pages.
- `app/robots.ts`, `app/sitemap.ts` — Dynamic SEO crawling and sitemap generation.
- `app/api/**` — 10 route handlers (Auth.js, login, register, upload, vote, download proxy, profile update, admin contests, admin proofs, cron contests).
- `components/HomeExperience.tsx` — Monolithic 2,238-line client component powering the entire homepage UI and all homepage modals.
- `components/ads/AdSlot.tsx` & `public/ad-300x250.html` — Sandboxed iframe Adsterra 300×250 ad component.
- `components/SocialBar.tsx` — Adsterra Social Bar script injector.
- `components/social/ShareButtons.tsx` — WhatsApp, Facebook, Telegram, and native/clipboard share buttons.
- `lib/prisma.ts`, `lib/formatters.ts`, `lib/telegram.ts`, `lib/translations/{bn,en,index}.ts` — Shared utilities and localization dictionaries.
- `prisma/schema.prisma`, `prisma/seed.ts` — Database schema and seed script.
- `auth.ts` — NextAuth v5 configuration.

**Uncommitted Local Workspace Changes (not yet committed/deployed):**
- Modified: `components/HomeExperience.tsx`, `lib/translations/bn.ts`, `lib/translations/index.ts`
- Untracked: `app/api/cron/contests/route.ts`, `lib/translations/en.ts`

---

## 3. Authentication, Authorization & Session Architecture

1. **Dual / Disconnected Auth Implementations:**
   - **NextAuth v5 (`auth.ts`):** Configured with `PrismaAdapter(prisma)`, `session: { strategy: "jwt" }`, `Google` provider, `createUser` signup bonus event (+50 points ledger entry), and `session` callback enriching `session.user` with `id`, `role`, `badge`, `pointsBalance`, `walletBalance`.
   - **Custom Email/Password (`app/api/auth/login/route.ts`, `app/api/auth/register/route.ts`):** Used by both `HomeExperience.tsx` and `app/login/page.tsx`. Compares plaintext `password` (`user.password !== password`) and returns `{ success, user }` JSON without creating a cookie or NextAuth session.
   - **Result:** On the homepage, `currentUser` lives only in React state (`useState`) and is lost on page refresh; `app/login/page.tsx` redirects to `/` after login without persisting user identity; `app/profile/page.tsx` and `app/rewards/page.tsx` display hardcoded demo user values instead of live session data.
2. **Missing Route & Endpoint Authorization:**
   - `/admin` (`app/admin/page.tsx`), `/api/admin/contests`, `/api/admin/proofs` have no server-side session or `ADMIN` role verification.
   - `/api/photos/upload` and `/api/user/profile` trust `userId` supplied in the request JSON body rather than verifying `auth()`.
   - `/api/photos/[id]/vote` checks `auth()` first, but falls back to `bodyUserId` if `session?.user?.id` is absent.

---

## 4. Adsterra Advertising & Monetization Audit

- **Social Bar (`components/SocialBar.tsx`):** Injects `https://bicea.org/14/351634b4c0dbc8d6e70c8df13d982540` (`data-cfasync="false"`) globally inside `HomeExperience.tsx`.
- **300×250 Banner (`components/ads/AdSlot.tsx` + `public/ad-300x250.html`):** Uses Adsterra key `2dfcfc831a8670105e30534ff730ad9c` loaded from `https://bicea.org/22/2dfcfc831a8670105e30534ff730ad9c` inside a `300x250` iframe (`zoneId` default prop `"32346376"` is currently unused inside the iframe src).
  - Used on homepage Row 4 right sidebar below Monthly Leaderboard (`HomeExperience.tsx` line 1461), inside the Voting modal (line 2045), and inside the Download verification modal (line 2204).
- **Direct Link (`HomeExperience.tsx` line 170):** Uses `process.env.NEXT_PUBLIC_ADSTERRA_DIRECT_LINK` (with fallback URL) opened in a new tab on vote verification start and download verification steps.
- **Gaps Against Design Requirements:**
  - Homepage Row 1/Row 2 right sidebar currently shows a **hardcoded static dark promo box** ("Capture Share & Earn with PicEarnHub Pro" at lines 1026–1044) instead of the dedicated **300×250 Adsterra placement** below Latest News / Payment Proofs.
  - `app/photos/[id]/page.tsx` (lines 140–143) shows a static placeholder box `[৩০০x২৫০ সাইজ বিজ্ঞাপন]` instead of `<AdSlot />`.

---

## 5. Localization & Typography Audit

- **Dictionaries:** `lib/translations/bn.ts` and `lib/translations/en.ts` both define rich nested translation keys (`brand`, `header`, `nav`, `discovery`, `hero`, `sidebar`, `contests`, `quickAccess`, `filters`, `gallery`, `leaderboard`, `banners`, `champion`, `mobileNav`, `modals.*`).
- **Build-Breaking Syntax Error:** `lib/translations/index.ts` line 7 contains a stray markdown fence ```` ``` ```` causing `tsc --noEmit` to fail (`TS1160: Unterminated template literal`).
- **Incomplete Wiring:**
  - Language state (`lang` in `HomeExperience.tsx`) is local React state only — not persisted (`localStorage` / cookie) and not accessible from any inner page (`/leaderboard`, `/hall-of-fame`, `/rewards`, `/profile`, `/photos/[id]`, `/admin`, `/login`, `/faq`, `/contact`, `/terms`, `/privacy`).
  - All inner pages are hardcoded in Bangla.
  - Inside `HomeExperience.tsx`, modals (Upload, Auth, Profile Edit, Voting Gate, Download Quality, Proof Lightbox) still contain hardcoded English strings instead of reading from `dict.modals.*`, even though `bn.ts` and `en.ts` already define those translations.
  - `toBengaliNumber` and `toBengaliDate` in `lib/formatters.ts` work cleanly for Bangla; English formatting is handled inline in a few places.

---

## 6. Build, Typecheck & Technical Debt Findings

- **TypeScript Check (`.\node_modules\.bin\tsc.cmd --noEmit`):** **FAILED** with 1 syntax error:
  - `lib/translations/index.ts(7,4): error TS1160: Unterminated template literal.`
- **Automated Tests / Linter:** No test suite or `lint` script is configured in `package.json`.
- **Missing Backend Endpoints Referenced by UI:**
  - `POST /api/wallet/withdraw` (called by `app/profile/page.tsx`)
  - `POST /api/points/daily` (called by `app/rewards/page.tsx`)
  - `POST /api/admin/payouts` (called by `app/admin/page.tsx`)
  - `POST /api/admin/announcements` (called by `app/admin/page.tsx`)
- **Hardcoded Demo Data on Inner Pages:**
  - `app/profile/page.tsx` displays hardcoded demo user & photos (`usr_demo`, `$25.50`, `145` points).
  - `app/rewards/page.tsx` displays hardcoded `145` points and `KOMOL-BD` referral code.
  - `app/admin/page.tsx` displays hardcoded `trx-demo-1`, `trx-demo-2` payouts.
  - `HomeExperience.tsx` header shows fallback `1,250` points when unauthenticated.
- **Image & Performance Debt:**
  - `public/logo.png` is **3.06 MB** (`3,059,498` bytes), loaded directly in the header `<img>` alongside a fallback `<Camera />` icon.
  - Uploaded photos are stored as Base64 data URIs in `Photo.imageUrl` (`@db.Text`) with `aspectRatio` hardcoded to `RATIO_16_9` regardless of actual image dimensions.
  - `HomeExperience.tsx` is a single 2,238-line file handling layout, navigation, search, filtering, 6 modals, ads, and download logic.
- **External / Config Mismatches:**
  - `lib/telegram.ts` line 43 links to legacy domain `https://www.photoearngallery.site/admin`.
  - `app/api/cron/contests/route.ts` exists locally, but there is no `vercel.json` cron configuration, and `CRON_SECRET` has a hardcoded fallback string.
