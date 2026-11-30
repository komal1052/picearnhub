# PicEarnHub – UI/UX & Engineering Implementation Plan (`UI_UX_IMPLEMENTATION_PLAN.md`)

**Guiding Vision:** *"Photography community first, contest platform second, earning platform third."*  
**Note on Visual Reference:** No mockup image was attached to the master prompt; Phase 1+ will follow all layout, palette, typography, and placement rules in the master prompt (and any reference screenshots you share upon review).

---

## 1. Design System & Typography Tokens

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| Primary Purple | `#6339DF` | Primary CTAs, active nav highlights, links, focus rings |
| Deep Purple | `#4213B8` | Full-width Row 2 navigation bar, deep brand banners |
| Soft Lavender | `#F0EBFF` | Category discovery section, selected surface accents |
| Page Background | `#F7F6FC` | Global canvas (`bg-brand-bg`) |
| White | `#FFFFFF` | Cards, sidebar modules, forms, modals |
| Dark Text | `#17152F` | Headings, body copy, labels |
| Gold | `#FFC400` | Upload Photo CTA, contest prizes, premium highlights |
| Green | `#10B981` | Verified/success states, completed payout tags |
| Blue | `#168FE7` | Info indicators, secondary selected actions |

- **Typography:** Keep `Hind_Siliguri` (`400`, `500`, `600`, `700`) with `bengali` + `latin` subsets, plus crisp line-heights (`leading-relaxed` / `1.6` for Bengali prose) to prevent clipped ascenders/descenders (Matra/Kar clipping).
- **CSS & Polish:** Remove ad-hoc glow clutter and inconsistent border styles; standardize radii (`rounded-2xl` / `rounded-3xl`), subtle borders (`#EAE8F5`), and accessible focus-visible outlines.

---

## 2. Phased Implementation Plan (Zero Breaking Backend Changes)

### Phase 1 – Design System, Modular Layout & Bilingual Architecture
1. **Fix TS Syntax Error:** Remove stray ```` ``` ```` on line 7 of `lib/translations/index.ts`.
2. **Global Language Provider (`components/LanguageProvider.tsx`):**
   - Default to Bangla (`bn-BD`), persist choice (`localStorage` + cookie `picearnhub_lang`), expose `useLanguage()` hook across **every** page (`Home`, `Photos/[id]`, `Leaderboard`, `Hall of Fame`, `Rewards`, `Profile`, `Login`, `Admin`, `FAQ`, `Contact`, `Terms`, `Privacy`).
   - Expand `bn.ts` and `en.ts` cleanly for any missing inner-page keys without altering user-generated photo titles, bios, or descriptions.
3. **Shared Shell Components:**
   - Extract `components/layout/SiteHeader.tsx`: Compact Row 1 (optimized logo + PicEarnHub + tagline, prominent search bar, `বাংলা | English` switcher, notifications, real points balance when signed in, Sign In / Avatar dropdown) + Row 2 full-width Deep Purple (`#4213B8`) navigation bar (`Home`, `Explore Photos`, `Categories`, `Photographers`, `Contests`, `Leaderboard`, `Hall of Fame`, Gold `Upload Photo` CTA) + Mobile bottom bar with central Camera Upload FAB.
   - Extract `components/layout/SiteFooter.tsx`: Links to `FAQ`, `Contact`, `Terms`, `Privacy`, `Hall of Fame`, `Leaderboard`, and community info.
4. **Optimize Brand Asset:** Compress/resize `public/logo.png` (currently 3.06 MB) or serve a crisp lightweight SVG/WebP variant alongside it so header LCP is instant.

### Phase 2 – Homepage Layout & Component Modernization
Decompose `HomeExperience.tsx` into focused modules (`HeroSlider.tsx`, `NoticesSidebar.tsx`, `CategoryStrip.tsx`, `ContestGrid.tsx`, `QuickAccessPanel.tsx`, `PhotoGallery.tsx`, `LeaderboardWidget.tsx`, `Modals/*`) matching the exact 5-row desktop structure:
- **Row 1:** Left (8 cols) Hero / Featured Photo Slider (auto-advance 5s, pause on hover/focus & `prefers-reduced-motion`, photographer avatar/badge, votes, views, prev/next, dots) | Right (4 cols) Live News / Notices & Payment Proofs tabs with notice date, "View all notices" modal/view, and click-to-open receipt lightbox.
- **Row 2:** Left (8 cols) Photography Category Discovery on Soft Lavender (`#F0EBFF`) with circular thumbnails, horizontal scroll, real category filtering, and **`All Categories` / `সব ক্যাটাগরি` button anchored at the FAR RIGHT END inside the category section** | Right (4 cols) **First Adsterra 300×250 placement** (`<AdSlot />`) replacing the static promo box.
- **Row 3:** Left (8 cols) Active Contest Cards (`24h`, `7d`, `30d`) with uniform height, real DB participant count, prize pool, remaining time, and Join CTA | Right (4 cols) Quick Access 6-tile panel.
- **Row 4:** Left (8 cols) Popular & Viral Photography Gallery (balanced masonry preserving `16:9`, `9:16`, `1:1`, `4:5` proportions, search, filter pills `All`, `16:9`, `9:16`, `Free`, `AI Generated`, `HD/2K`, sort control, loading/empty/error states) | Right (4 cols) Monthly Leaderboard card.
- **Row 5:** Right (4 cols) **Second Adsterra 300×250 placement** (`<AdSlot />`) below Leaderboard + Champion CTA card.
- **Modals:** Localize all 6 modals (`Lightbox`, `Upload`, `Edit Profile`, `Proof Lightbox`, `Auth`, `Voting Gate`, `Download Quality`) using `dict.modals.*`, add `Esc` key + focus handling, and preserve all existing voting/download/upload rules.

### Phase 3 – Inner Pages Modernization
Incrementally upgrade all existing routes to use the shared `<SiteHeader />`, `<SiteFooter />`, bilingual context, and design tokens:
1. `/photos/[id]` — Bilingual labels, real `<AdSlot />` replacing the placeholder ad box, localized `<ShareButtons />`.
2. `/leaderboard` & `/hall-of-fame` — Bilingual UI, refined podium and winner cards, consistent spacing.
3. `/profile` & `/rewards` — Bilingual UI, clean forms/cards *(pending approval on wiring missing backend APIs vs. session data)*.
4. `/login` — Bilingual login/registration UI *(pending approval on unifying session persistence)*.
5. `/faq`, `/contact`, `/terms`, `/privacy` — Bilingual content, consistent cards and header/footer.
6. `/admin` — Bilingual tabbed layout *(pending approval on adding server-side admin auth & missing payout/notice endpoints)*.

### Phase 4 & 5 – Responsive, Accessibility & Regression Testing
- Browser verification & screenshots at `1440×900`, `1366×768`, `768×1024`, and `390×844` in both Bangla and English.
- Zero console errors, zero horizontal overflow, zero Bengali glyph clipping, and full verification against `EXISTING_FEATURES.md`.

---

## 3. Items Requiring User Approval Before Implementation

Because of the Strict Project Preservation Policy (Part 3), the following items go beyond pure UI/UX styling and require your explicit approval before we touch backend code or database data:

1. **Missing API Endpoints Called by Existing Pages:**
   - Implement `POST /api/wallet/withdraw` (for `/profile` withdraw modal using `Transaction` model).
   - Implement `POST /api/points/daily` (for `/rewards` daily +10 pts check-in using `User.lastDailyCheckin` & `PointTransaction`).
   - Implement `GET/POST /api/admin/payouts` and `POST /api/admin/announcements` (for `/admin` payouts & notices tabs).
2. **Authentication & Security Hardening (Non-Destructive):**
   - Persist email/password login via NextAuth `Credentials` provider (or signed session cookie) alongside Google OAuth so `currentUser` does not reset on refresh and `/profile`, `/rewards`, `/api/photos/upload`, `/api/user/profile`, `/api/photos/[id]/vote` verify real `auth()` sessions instead of trusting client-sent `userId` or hardcoded demo users.
   - Protect `/admin` and `/api/admin/**` with server-side `role === "ADMIN"` verification.
3. **Server-Side Point Validation for 2-Point Vote Skip & Download Unlocks:**
   - Currently `HomeExperience.tsx` deducts 2 points in React state only during vote skip and executes downloads client-side without recording `UnlockedPhoto` or deducting points server-side. Confirm whether you want us to wire server-side point deduction/unlock tracking into `/api/photos/[id]/vote` and `/api/download` (using existing `PointTransaction` / `UnlockedPhoto` tables).
4. **Suggested Categories (Part 10):**
   - Confirm whether to keep the existing seeded categories (`Nature`, `Street`, `Wallpaper`, `Abstract`, `Portrait`) or also expand the upload/discovery dropdowns with the 20 suggested categories from Part 10 (no DB migration required since `Photo.category` is a `String`).
5. **Upload Aspect Ratio Detection:**
   - Detect actual `width` & `height` during client image resize in upload modal so portraits are stored as `RATIO_9_16` / `RATIO_4_5` instead of hardcoding `RATIO_16_9`.
6. **Approved Visual Mockup:**
   - Share the latest approved visual reference screenshot(s) if you have them, or confirm proceeding with the Part 4–13 layout specifications.
