# PicEarnHub – Risk & Dependency Report (`RISK_AND_DEPENDENCY_REPORT.md`)

---

## 1. High-Priority Risks & Broken/Incomplete Existing Flows

| Risk ID | Severity | Area | Finding | Impact & Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| **R-01** | **Critical (Security)** | Admin & API Auth | `/admin`, `/api/admin/contests`, `/api/admin/proofs` have **no authentication or `ADMIN` role check**. `/api/photos/upload` and `/api/user/profile` accept arbitrary `userId` from request body; `/api/photos/[id]/vote` falls back to `bodyUserId`. | Any unauthenticated caller could create contests, upload proofs, or act as another user. **Mitigation:** Enforce `auth()` session + `role` checks server-side (pending approval). |
| **R-02** | **Critical (Broken Build)** | Localization | `lib/translations/index.ts` line 7 has a stray ```` ``` ```` causing `tsc --noEmit` to fail (`TS1160`). | Blocks clean TypeScript compilation / deployment of local uncommitted changes. **Mitigation:** Remove stray line in Phase 1. |
| **R-03** | **High (Incomplete Backend)** | Missing Endpoints | Pages call 4 non-existent routes: `/api/wallet/withdraw` (`/profile`), `/api/points/daily` (`/rewards`), `/api/admin/payouts` & `/api/admin/announcements` (`/admin`). | Actions silently fail or show misleading `catch`-block success alerts without persisting to PostgreSQL. **Mitigation:** Implement routes against existing Prisma models upon approval. |
| **R-04** | **High (Hardcoded Demo Data)** | Profile, Rewards, Admin, Header | `/profile` and `/rewards` display hardcoded demo balances (`$25.50`, `145 pts`, `KOMOL-BD`); `/admin` payouts tab shows fake `trx-demo-1/2`; Header shows `1,250` fallback points when logged out. | Violates real-DB data policy and misleads users. **Mitigation:** Wire to real `auth()` session & Prisma queries upon approval. |
| **R-05** | **High (Session Loss)** | Auth Persistence | Custom `/api/auth/login` & `/register` do not issue a session cookie/JWT; `HomeExperience.tsx` keeps `currentUser` in React `useState` only. Plaintext passwords are stored/compared directly. | Refreshing the page logs users out; `/login` redirect loses user state. **Mitigation:** Bridge email/password login into NextAuth session (without breaking existing accounts). |
| **R-06** | **Medium (Monetization Integrity)** | Vote Skip & Downloads | 2-point vote skip deducts points only in React state; 720p/1080p/2K download tiers execute client-side without server-side watermark/point deduction or `UnlockedPhoto` verification. | Frontend state could be bypassed and point ledger (`PointTransaction`) is not updated for skips/unlocks. **Mitigation:** Validate & log transactions server-side upon approval. |
| **R-07** | **Medium (Ad Placement)** | Adsterra Slots | Row 1/2 right sidebar uses a static dark promo div instead of a real `300×250` `<AdSlot />`; `/photos/[id]` shows a static placeholder box. | Missed ad impressions and mismatch with Part 7 / Part 22 spec. **Mitigation:** Render real `<AdSlot />` using existing `ad-300x250.html`. |
| **R-08** | **Medium (Performance & Storage)** | Images & Bundle | `public/logo.png` is 3.06 MB; uploaded photos are stored as Base64 strings inside `Photo.imageUrl` (`@db.Text`) with `aspectRatio` hardcoded to `RATIO_16_9`. | Large DB payloads, slow initial page hydration (`HomeExperience.tsx` receives all approved photos inline), and distorted portrait thumbnails if uploaded via modal. **Mitigation:** Optimize `logo.png`, detect aspect ratio on upload, and consider pagination/lazy loading. |
| **R-09** | **Low/Medium (Localization & Routing)** | Language & Inner Pages | `lang` state does not persist across refreshes or inner pages; `HomeExperience.tsx` modals use hardcoded English strings; `tsconfig.json` has `"strict": false`; `lib/telegram.ts` references legacy domain `photoearngallery.site`. | Inconsistent bilingual UX and hidden type issues. **Mitigation:** Global `LanguageProvider`, complete `dict` wiring, update Telegram admin link via `NEXT_PUBLIC_APP_URL`. |

---

## 2. External & Environment Dependencies

| Dependency | Usage | Verification Status |
| :--- | :--- | :--- |
| **PostgreSQL (`DATABASE_URL`)** | Primary Prisma datastore | Configured in `.env` (not inspected for secrets); schema & seed verified |
| **Google OAuth (`auth.ts`)** | `NextAuth` Google provider | Configured via env vars; not tested live during read-only Phase 0 |
| **Adsterra Scripts** | `bicea.org` (Social Bar & 300×250), `asiafilm.org` (Direct Link) | Live external scripts; ad fill depends on third-party network & adblockers |
| **Telegram Bot API (`lib/telegram.ts`)** | Upload, withdrawal, contest winner alerts | Optional; gracefully skips if env tokens are absent |
| **Unsplash Remote Images** | Seed dataset & fallback images | Allowed in `next.config.mjs` `remotePatterns` |
| **Cloudflare R2 (`@aws-sdk/client-s3`)** | Listed in `package.json` & `next.config.mjs` | Unused in current code; all uploads currently store Base64 in PostgreSQL |
| **Vercel Cron (`/api/cron/contests`)** | Automatic contest resolution | Route exists locally (untracked); `vercel.json` schedule not yet configured |

---

## 3. Approval Checklist

Before proceeding from Phase 0 to Phase 1+, please confirm:
1. Approval of the **UI/UX modernization plan** (`UI_UX_IMPLEMENTATION_PLAN.md`) and whether you have visual reference screenshots to attach.
2. Approval to fix the **4 missing API endpoints** (`/api/wallet/withdraw`, `/api/points/daily`, `/api/admin/payouts`, `/api/admin/announcements`) and replace hardcoded demo data on `/profile`, `/rewards`, and `/admin` with live DB queries.
3. Approval to unify **session persistence & route authorization** (`auth()` checks on `/admin`, `/api/admin/**`, upload, vote, profile) while preserving all existing user accounts and records.
4. Decision on **category list** (keep existing vs. add the 20 suggested categories from Part 10).
