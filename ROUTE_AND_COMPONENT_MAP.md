# PicEarnHub – Route & Component Map (`ROUTE_AND_COMPONENT_MAP.md`)

---

## 1. App Router Pages (`app/**/page.tsx`)

| Route | File | Rendering | Auth Guard | Purpose & Current State |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `app/page.tsx` | Server Component (`revalidate = 0`) | Public | Queries `Contest`, `Photo`, `Announcement`, `PayoutProof`; renders `<HomeExperience />` |
| `/photos/[id]` | `app/photos/[id]/page.tsx` | Server Component + `generateMetadata` | Public | Photo details, photographer card, vote count, `<ShareButtons />`, placeholder ad box |
| `/leaderboard` | `app/leaderboard/page.tsx` | Server Component (`revalidate = 60`) | Public | Top 3 podium + ranked creator list sorted by total `APPROVED` photo votes |
| `/hall-of-fame` | `app/hall-of-fame/page.tsx` | Server Component (`revalidate = 300`) | Public | Grid of `COMPLETED` contests and winning entries (`isWinner: true`) |
| `/rewards` | `app/rewards/page.tsx` | Client Component | None (uses hardcoded demo state) | Points balance, daily check-in (`POST /api/points/daily` missing), referral link, points usage chart |
| `/profile` | `app/profile/page.tsx` | Client Component | None (uses hardcoded demo user) | User profile, badge milestone bar, uploaded photos, Withdraw modal (`POST /api/wallet/withdraw` missing) |
| `/login` | `app/login/page.tsx` | Client Component | Public | Email/password Login & Register form calling `/api/auth/login` and `/api/auth/register` |
| `/admin` | `app/admin/page.tsx` | Client Component | **None** (unprotected!) | 4-tab admin panel: Contests, Payouts (hardcoded demo + missing endpoint), Notices (missing endpoint), Payment Proofs |
| `/faq` | `app/faq/page.tsx` | Server Component | Public | 6 Bangla FAQ cards + WhatsApp CTA |
| `/contact` | `app/contact/page.tsx` | Client Component | Public | WhatsApp, email (`picearnhub@gmail.com`), Dhaka location, client-only alert form |
| `/terms` | `app/terms/page.tsx` | Server Component | Public | 5 Terms of Service sections (copyright, fair voting, payout policy, AI art, moderation) |
| `/privacy` | `app/privacy/page.tsx` | Server Component | Public | Privacy Policy sections |
| `/robots.txt` | `app/robots.ts` | Metadata Route | Public | Disallows `/admin/` and `/api/`; explicitly allows AI bots on public routes |
| `/sitemap.xml` | `app/sitemap.ts` | Metadata Route | Public | Static routes + up to 1,000 `APPROVED` `/photos/[id]` URLs |

### Referenced / Planned Navigation Targets Without Dedicated Pages Yet
- `/explore` or `#discovery-strip` — Currently `Explore Photos` and `Categories` scroll to `#discovery-strip` on `/`.
- `/photographers` — Currently links to `/leaderboard`.
- `/contests` — Currently scrolls to `#ongoing-contests` on `/` (and `All Contests` links to `/hall-of-fame`).
- `/wallet`, `/my-photos` — Currently all Quick Access tiles (`My Wallet`, `My Photos`, `My Profile`) route to `/profile`.

---

## 2. API Routes (`app/api/**/route.ts`)

| Endpoint | Methods | Auth Check | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/auth/[...nextauth]` | `GET`, `POST` | Auth.js managed | Google OAuth handlers from `auth.ts` |
| `/api/auth/login` | `POST` | Public | Email + plaintext password check; returns user JSON |
| `/api/auth/register` | `POST` | Public | Creates `User` + +50 `SIGNUP_BONUS` `PointTransaction` |
| `/api/photos/upload` | `POST` | Checks `userId` in body | Creates `APPROVED` `Photo`, joins active `ContestEntry`, increments `pointsBalance` by 15, sends Telegram alert |
| `/api/photos/[id]/vote` | `POST` | `auth()` with `bodyUserId` fallback | Blocks self/duplicate votes, creates `Vote`, increments counts, updates `BLUE_VERIFIED` / `FIRE_CREATOR` badges |
| `/api/download` | `GET` | Public | Proxies `url` (Base64 or external URL) with `Content-Disposition: attachment` |
| `/api/user/profile` | `PUT` | Checks `userId` in body | Updates `name`, `phone`, `bio`, `location`, `avatarUrl` |
| `/api/admin/contests` | `GET`, `POST` | **None** | Lists all contests with entry counts; creates new `ACTIVE` contest |
| `/api/admin/proofs` | `GET`, `POST` | **None** | Lists latest 6 `PayoutProof` records; creates new `PayoutProof` |
| `/api/cron/contests` | `GET` | `Bearer ${CRON_SECRET}` | Resolves expired `ACTIVE` contests, credits winner wallet, creates next cycle, sends Telegram alert |

---

## 3. Components Map (`components/**`)

| Component | Path | Type | Role & Notes |
| :--- | :--- | :--- | :--- |
| `HomeExperience` | `components/HomeExperience.tsx` | Client (2,238 lines) | Contains Header, Desktop Nav, Hero Slider, Sidebar Notices/Proofs, Category Strip, Contests, Quick Access, Masonry Gallery, Leaderboard, Ad slots, Champion CTA, Mobile Bottom Bar, and 6 Modals (Lightbox, Upload, Profile Edit, Proof Lightbox, Auth, Voting Gate, Download Quality). Needs modular decomposition in Phase 1/2. |
| `AdSlot` | `components/ads/AdSlot.tsx` | Client (34 lines) | Renders `SPONSORED ADVERTISEMENT` label + `300x250` rounded container + `<iframe src="/ad-300x250.html">`. |
| `SocialBar` | `components/SocialBar.tsx` | Client (25 lines) | Appends Adsterra Social Bar external `<script>` on mount and cleans up on unmount. |
| `ShareButtons` | `components/social/ShareButtons.tsx` | Client (116 lines) | Share widget for `/photos/[id]` (WhatsApp, Facebook, Telegram, Web Share / Clipboard copy). Currently Bangla-only. |

---

## 4. Library & Translation Modules (`lib/**`)

- `lib/prisma.ts` — Singleton `PrismaClient` instance.
- `lib/formatters.ts` — `toBengaliNumber()`, `formatTaka()`, `toBengaliDate()`.
- `lib/telegram.ts` — Telegram Bot API alert helpers (`sendTelegramAlert`, `notifyPhotoUploadAlert`, `notifyWithdrawalAlert`, `notifyContestWinnerAlert`).
- `lib/translations/bn.ts` — Complete Bangla (`bn`) UI dictionary (227 lines).
- `lib/translations/en.ts` — Complete English (`en`) UI dictionary (227 lines, untracked).
- `lib/translations/index.ts` — Re-exports `bn`, `en`, `t` (**has stray ```` ``` ```` on line 7**).
