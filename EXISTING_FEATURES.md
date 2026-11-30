# PicEarnHub – Existing Features & Preservation Matrix (`EXISTING_FEATURES.md`)

This document inventories every feature present in the existing PicEarnHub codebase and defines the preservation and regression-test criteria for each.

---

## 1. Complete Feature Inventory

1. **Homepage Discovery & Community Experience (`/`):**
   - Sticky brand header (logo, tagline, search bar, `বাংলা | English` switcher, notification button, points balance pill, sign-in/profile dropdown).
   - Deep-purple secondary desktop navigation bar with gold Upload Photo CTA.
   - Dynamic Hero Featured Photo Slider (top 5 approved photos by vote count, 5s auto-rotate, prev/next arrows, dot indicators, click-to-preview, Join Contest CTA).
   - Sidebar Live Notices & Payment Proofs panel (tabs for Announcements vs. Payment Proofs, live badge, proof thumbnail click-to-open lightbox).
   - Soft-lavender Category Discovery strip with circular thumbnails.
   - Active Contest cards (`HOURLY_24`, `WEEKLY_7D`, `MONTHLY_30D`) with BDT/USD prize conversion and direct upload trigger.
   - Quick Access 6-tile grid (Leaderboard, Rewards, My Wallet, My Photos, My Profile, More).
   - Masonry photography gallery (`columns-1 sm:columns-2 md:columns-3`) with `16:9` / `9:16` aspect support, AI badge, Free/Premium badge, hover overlay with Download, Lightbox, and Vote actions.
   - Monthly Leaderboard widget ranked by aggregate approved photo votes.
   - Champion CTA banner.
   - Mobile fixed bottom navigation bar with centered elevated Camera Upload FAB.
2. **Fullscreen Photo Lightbox & Dedicated Photo Page (`/photos/[id]`):**
   - Modal lightbox on homepage with vote and download actions.
   - SEO-friendly dedicated page `/photos/[id]` with dynamic `generateMetadata`, photo preview, photographer badge/location, vote counter, and `<ShareButtons />` (WhatsApp, Facebook, Telegram, native share/copy link).
3. **Photo Upload & Contest Auto-Enrollment (`/api/photos/upload`):**
   - Client-side resize to max `1200px` JPEG Base64, title, category, contest selector, AI-generated checkbox + AI model name, +15 points increment on upload, automatic `ContestEntry` creation, Telegram admin alert.
4. **Voting & Human Verification Gate (`/api/photos/[id]/vote`):**
   - Requires logged-in user; blocks self-voting and duplicate votes (`Vote` per `entryId` + `userId`).
   - 6-second countdown modal with Adsterra Direct Link + `300x250` `<AdSlot />` + 2-point skip option.
   - Atomic Prisma transaction creating `Vote`, incrementing `ContestEntry.votesReceived` and `Photo.voteCount`, and auto-awarding `BLUE_VERIFIED` (50+ total votes) and `FIRE_CREATOR` (100+ total votes) badges.
5. **Tiered Photo Download System (`HomeExperience.tsx`, `/api/download`):**
   - Four tiers in UI: `720P_WM` (free instant), `720P_CLEAN` (1 ad step / 5 pts), `1080P` (1 ad step / 10 pts), `2K` (2 ad steps / 25 pts).
   - Browser canvas/blob download engine (`handleExecuteDownload`) with server proxy fallback route `/api/download`.
6. **Authentication & Welcome Bonus (`auth.ts`, `/login`, `/api/auth/**`):**
   - NextAuth v5 Google OAuth + PrismaAdapter + +50 signup bonus (`PointTransaction`).
   - Email/password login & registration modal + `/login` page (+50 signup bonus ledger entry).
7. **User Profile & Withdrawal UI (`/profile`, `/api/user/profile`):**
   - Displays avatar, name, email, phone, location, bio, badge milestone progress bar (50/100 votes), uploaded photos, wallet balance, points balance, and withdrawal modal (`BKASH`, `NAGAD`, `ROCKET`, `SKRILL`, min $10).
   - Profile edit modal in `HomeExperience.tsx` with circular `150x150` avatar cropper calling `PUT /api/user/profile`.
8. **Rewards Center (`/rewards`):**
   - Points balance card, daily +10 points claim button, referral link copy widget (+25 pts info), +15 pts upload guide, points redemption cost chart (2 pts vote skip, 10 pts 1080p, 25 pts 2K).
9. **Leaderboard (`/leaderboard`) & Hall of Fame (`/hall-of-fame`):**
   - Live server-rendered creator podium (Top 3) + full ranked list based on approved photo votes.
   - Completed contests archive with winning photo, prize pool, creator badge, vote count, and end date.
10. **Admin Dashboard (`/admin`, `/api/admin/**`):**
    - 4 tabs: Contests (create + list), Payouts (approve/reject UI), Notices (publish form), Payment Proofs (upload screenshot resized to `800px` + create `PayoutProof`).
11. **Contest Auto-Resolution Cron (`/api/cron/contests`):**
    - Protected by `CRON_SECRET` Bearer token; resolves expired `ACTIVE` contests, credits `walletBalance` & `lifetimeEarned`, marks `isWinner = true`, creates next recurring contest cycle, and sends Telegram alert.
12. **Adsterra Monetization (`AdSlot.tsx`, `SocialBar.tsx`, `ad-300x250.html`):**
    - Social Bar script, 300×250 iframe banner, and Direct Link verification integration.
13. **Support, Legal & SEO (`/faq`, `/contact`, `/terms`, `/privacy`, `robots.ts`, `sitemap.ts`):**
    - FAQ, Contact channels (WhatsApp, Email, form), Terms of Service, Privacy Policy, robots.txt (including AI crawler rules), dynamic XML sitemap.

---

## 2. Feature-Preservation Matrix

| Feature | Existing Implementation | Files / Components | Data / API Dependencies | Planned Improvement | Regression Test |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Bilingual Localization (bn/en)** | `lang` state in `HomeExperience`; `bn.ts` & `en.ts` dicts; `index.ts` has syntax error | `lib/translations/{bn,en,index}.ts`, `HomeExperience.tsx`, inner pages | None (client state) | Fix `index.ts` syntax error; add persistent language context (`localStorage` + cookie) shared across **all** pages; wire `dict.modals.*` & inner pages | Switch `বাংলা \| English` on home and inner pages; refresh browser and verify language persists with zero untranslated UI labels |
| **Header & Navigation** | 2-row sticky header + deep purple nav + mobile bottom bar | `HomeExperience.tsx` | Search state, user state, lang state | Extract shared `<SiteHeader />` & `<SiteFooter />` used across home and inner pages; compact spacing; responsive mobile drawer/bar; real logged-in points only | Verify desktop (1440/1366), tablet (768), mobile (390) navigation links, active states, search filtering, and mobile FAB |
| **Hero Featured Slider** | Top 5 photos auto-slide every 5s with prev/next & dots | `HomeExperience.tsx` | `Photo` (`APPROVED`), `User` | Add accessible pause-on-hover/focus & `prefers-reduced-motion`, refined photography typography, view count + click-to-preview | Verify auto-advance, arrow/dot navigation, keyboard accessibility, and opening lightbox |
| **Live Notices & Payment Proofs** | Sidebar tabs (`NOTICES`, `PROOFS`), live badge, proof lightbox | `HomeExperience.tsx`, `app/page.tsx` | `Announcement`, `PayoutProof`, `GET /api/admin/proofs` | Add notice dates, "View all notices" drawer/view, accessible lightbox close (`Esc`) | Toggle Notices/Proofs tabs, open proof receipt modal, verify real DB items display |
| **Category Discovery Strip** | Lavender strip; chips map to aspect/AI/free instead of `photo.category`; button at top-right | `HomeExperience.tsx` | `Photo.category` | Filter accurately by `photo.category` (keeping orientation/AI/free filters separate); move "All Categories" button to **far right end** of category strip; propose missing categories for approval | Click category chips & "All Categories", confirm no overlap with sidebar ad and accurate gallery filtering |
| **Active Contests** | 3 gradient cards (`24h`, `7d`, `30d`) with prize & join CTA | `HomeExperience.tsx`, `app/page.tsx` | `Contest` (`ACTIVE`), `_count.entries` | Harmonize card heights/palette with design system, show real participant count & countdown/end date, preserve all contest rules | Verify real DB contests render, clicking "Join Now" opens upload pre-selecting that contest |
| **Quick Access Panel** | 6 icon tiles linking to `/leaderboard`, `/rewards`, `/profile`, `/faq` | `HomeExperience.tsx` | Route links | Preserve all working links and add consistent card styling & bilingual labels | Click each tile and confirm navigation to working routes |
| **Photography Gallery & Filters** | CSS `columns` masonry; filter pills (`ALL`, `16:9`, `9:16`, `FREE`, `AI`, `WALLPAPER`) + search | `HomeExperience.tsx` | `Photo`, `User`, `PhotoVariant` | Preserve proportions (`aspectRatio`), add sort dropdown (from `dict.filters`), loading/empty/error states, HD/2K badges, bilingual labels | Filter by aspect/AI/free/category/search/sort; verify zero broken images or layout overlap |
| **Fullscreen Lightbox & Photo Page** | Lightbox modal in `HomeExperience`; `/photos/[id]` detail page | `HomeExperience.tsx`, `app/photos/[id]/page.tsx`, `ShareButtons.tsx` | `Photo`, `User` | Add `Esc` close & keyboard focus handling in modal; wire real `<AdSlot />` & bilingual support on `/photos/[id]` | Open lightbox from hero/gallery; visit `/photos/[id]`; test share links & copy button |
| **Voting & 6s Verification** | 6s Adsterra countdown + Direct Link + 2-pt skip + `/api/photos/[id]/vote` | `HomeExperience.tsx`, `app/api/photos/[id]/vote/route.ts` | `Vote`, `ContestEntry`, `Photo`, `User` | Localize modal via `dict.modals.votingGate`; keep server-side vote rules intact; report `bodyUserId` & 2-pt server deduction gaps for approval | Logged-out click prompts login; logged-in vote enforces 6s wait, increments vote, blocks duplicate/self-vote |
| **Download Tiers & Proxy** | 4 tiers (`720P_WM`, `720P_CLEAN`, `1080P`, `2K`), client blob download, `/api/download` | `HomeExperience.tsx`, `app/api/download/route.ts` | `Photo`, `PhotoVariant`, `UnlockedPhoto`, `PointTransaction` | Localize modal via `dict.modals.download`; preserve 4-tier rules & Adsterra 1-step/2-step gates; flag point-unlock & watermark gaps for approval | Test free 720p download and 1-step/2-step countdown flows; confirm file downloads |
| **Auth & Registration** | NextAuth Google (`auth.ts`) + custom `/api/auth/{login,register}` + `/login` + Auth modal | `auth.ts`, `app/login/page.tsx`, `HomeExperience.tsx`, `app/api/auth/**` | `User`, `Account`, `Session`, `PointTransaction` | Unify/persist session state across refreshes and pages (propose backend auth fix for approval); localize auth UI | Register/login, verify +50 bonus rule preserved and session feedback works |
| **Profile, Wallet & Rewards** | `/profile`, `/rewards`, Profile Edit modal, `PUT /api/user/profile` | `app/profile/page.tsx`, `app/rewards/page.tsx`, `HomeExperience.tsx`, `app/api/user/profile/route.ts` | `User`, `Photo`, `Transaction`, `PointTransaction`, `PayoutAccount` | Redesign UI with bilingual support; flag missing `/api/wallet/withdraw` and `/api/points/daily` and demo data for approval | Edit profile avatar/fields and verify DB update; verify withdraw modal validation |
| **Leaderboard & Hall of Fame** | `/leaderboard` (Top 3 podium + list), `/hall-of-fame` (completed contests) | `app/leaderboard/page.tsx`, `app/hall-of-fame/page.tsx` | `User`, `Photo`, `Contest`, `ContestEntry` | Add shared header/footer, bilingual support, period/visual polish while preserving ranking calculations | Verify rankings match `Photo.voteCount` sums and winners match `ContestEntry.isWinner` |
| **Admin Dashboard** | `/admin` (4 tabs) + `/api/admin/{contests,proofs}` + `/api/cron/contests` | `app/admin/page.tsx`, `app/api/admin/**`, `app/api/cron/contests/route.ts` | `Contest`, `PayoutProof`, `Announcement`, `Transaction` | Improve UI & bilingualism; flag missing admin auth guard, missing `/api/admin/payouts` & `/api/admin/announcements` for approval | Create contest, upload payment proof, verify homepage reflects changes |
| **Adsterra Placements** | `SocialBar.tsx`, `AdSlot.tsx` (`ad-300x250.html`), Direct Link | `components/SocialBar.tsx`, `components/ads/AdSlot.tsx`, `public/ad-300x250.html` | `NEXT_PUBLIC_ADSTERRA_DIRECT_LINK` | Place real 300×250 `<AdSlot />` in Sidebar Row 2 (replacing static promo card) and keep Row 5 `<AdSlot />` below Leaderboard + `/photos/[id]` | Inspect rendered DOM at 1440/1366/768/390; verify both homepage 300×250 iframes & SocialBar load without overlap |
