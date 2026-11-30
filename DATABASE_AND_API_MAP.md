# PicEarnHub – Database & API Map (`DATABASE_AND_API_MAP.md`)

**Database Provider:** PostgreSQL via Prisma (`prisma/schema.prisma`)  
**Policy:** Existing tables, columns, enums, and relationships must be preserved without destructive changes or resets.

---

## 1. Database Models, Enums & Relationships

### Enums
- `Role`: `USER`, `CREATOR`, `MODERATOR`, `ADMIN`
- `BadgeType`: `NONE`, `BLUE_VERIFIED`, `FIRE_CREATOR`, `LEGENDARY`
- `AspectRatio`: `RATIO_16_9`, `RATIO_9_16`, `RATIO_1_1`, `RATIO_4_5`
- `PhotoStatus`: `PENDING_MODERATION`, `APPROVED`, `REJECTED`, `FLAGGED`
- `ResolutionTier`: `RES_720P`, `RES_1080P`, `RES_2K`
- `ContestTier`: `HOURLY_24`, `WEEKLY_7D`, `MONTHLY_30D`
- `ContestStatus`: `UPCOMING`, `ACTIVE`, `CALCULATING`, `COMPLETED`
- `PaymentMethod`: `BKASH`, `NAGAD`, `ROCKET`, `STRIPE`, `PAYPAL`, `SKRILL`
- `TransactionType`: `DEPOSIT`, `PHOTO_PURCHASE`, `CONTEST_PRIZE`, `WITHDRAWAL`
- `TransactionStatus`: `PENDING`, `COMPLETED`, `FAILED`, `REJECTED`
- `PointReason`: `SIGNUP_BONUS`, `DAILY_CHECKIN`, `PHOTO_UPLOAD`, `VOTE_CAST`, `REFERRAL_BONUS`, `AD_WATCH`, `UNLOCK_1080P_SPENT`, `UNLOCK_2K_SPENT`, `VOTE_BYPASS_SPENT`

### Models & Relationships
1. **`User`**
   - Core fields: `id`, `email` (unique), `password`, `name`, `phone`, `bio`, `emailVerified`, `image`, `avatarUrl`, `location`, `role`, `badge`.
   - Financials & Points: `walletBalance` (`Decimal(12,2)`), `pendingPayout` (`Decimal(12,2)`), `lifetimeEarned` (`Decimal(12,2)`), `pointsBalance` (`Int`, default `50`), `lastDailyCheckin`, `lastVoteDate`, `dailyVotesCount`.
   - Referral self-relation: `referralCode` (unique), `referredById` -> `User.referrals`.
   - Relations: `accounts` (`Account[]`), `sessions` (`Session[]`), `photos` (`Photo[]`), `votesCast` (`Vote[]`), `contestEntries` (`ContestEntry[]`), `transactions` (`Transaction[]`), `payoutAccounts` (`PayoutAccount[]`), `pointTransactions` (`PointTransaction[]`), `unlockedPhotos` (`UnlockedPhoto[]`).
2. **`Account`, `Session`, `VerificationToken`** — Standard Auth.js / PrismaAdapter models (`onDelete: Cascade` to `User`).
3. **`Photo`**
   - Belongs to `User` (`userId`).
   - Fields: `title`, `imageUrl` (`@db.Text`), `description`, `category`, `aspectRatio`, `isFree`, `status`, `isAiGenerated`, `aiModelUsed`, `nsfwScore`, `moderationNotes`, `viewCount`, `downloadCount`, `voteCount`.
   - Relations: `variants` (`PhotoVariant[]`), `contestEntries` (`ContestEntry[]`).
   - Indexes: `[status, createdAt]`, `[userId]`, `[isAiGenerated]`, `[category]`.
4. **`PhotoVariant`**
   - Belongs to `Photo` (`photoId`); unique `[photoId, tier]`.
   - Fields: `tier`, `storageKey`, `fileSizeKb`, `width`, `height`, `isWatermarked`, `price`.
5. **`UnlockedPhoto`**
   - Optional `User` (`userId`); tracks `photoId`, `tier`, `clientIp`, `expiresAt`.
6. **`Contest`**
   - Fields: `title`, `tier`, `prizePool` (`Decimal(10,2)`), `startTime`, `endTime`, `status`, `allowAi`.
   - Relations: `entries` (`ContestEntry[]`).
7. **`ContestEntry`**
   - Joins `Contest` (`contestId`), `Photo` (`photoId`), `User` (`userId`); unique `[contestId, photoId]`.
   - Fields: `votesReceived`, `isWinner`, `rankPosition`; relation `votes` (`Vote[]`).
8. **`Vote`**
   - Belongs to `ContestEntry` (`entryId`), optional `User` (`userId`).
   - Fields: `ipAddress`, `fingerprint`; unique `[entryId, ipAddress, fingerprint]`.
9. **`PayoutAccount`** — Belongs to `User`; `gateway`, `accountDetails`, `isDefault`.
10. **`Transaction`** — Belongs to `User`; `type`, `amount`, `gateway`, `status`, `referenceId`, `adminNote`.
11. **`PointTransaction`** — Belongs to `User`; `amount`, `reason`, `description`.
12. **`Announcement`** — `title`, `content`, `badgeTag`, `linkUrl`, `isActive`, `priority`.
13. **`AdPlacement`** — `slotName` (unique), `provider`, `scriptCode`, `isActive`. *(Note: currently defined in schema but unused by `AdSlot.tsx` / `admin/page.tsx`.)*
14. **`PayoutProof`** — `userName`, `amount`, `gateway`, `proofImage` (`@db.Text`), `trxId`, `createdAt`.

---

## 2. API Contracts & Data Flow

| Route | Inputs | DB Operations | Response |
| :--- | :--- | :--- | :--- |
| `POST /api/auth/register` | `{ name, email, password }` | `user.findUnique`, `user.create`, `pointTransaction.create` (+50) | `{ success, message, user }` |
| `POST /api/auth/login` | `{ email, password }` | `user.findUnique` | `{ success, user }` |
| `GET/POST /api/auth/[...nextauth]` | OAuth callback / session | Auth.js `PrismaAdapter` + `createUser` bonus event | NextAuth JWT session |
| `POST /api/photos/upload` | `{ title, category, contestId, isAiGenerated, aiModelUsed, imageBase64, userId }` | `user.findUnique`, `photo.create`, `contestEntry.create`, `user.update` (`pointsBalance +15`) | `{ success, message, photo }` |
| `POST /api/photos/[id]/vote` | `{ fingerprint, userId? }` | `photo.findUnique`, `vote.findFirst`, `$transaction` (`vote.create`, `contestEntry.update`, `photo.update`, badge milestone check) | `{ success, message, votes }` |
| `GET /api/download` | `?url=...&filename=...` | None (streams image or decodes Base64) | Binary attachment response |
| `PUT /api/user/profile` | `{ userId, name, phone, bio, location, avatarUrl }` | `user.update` | `{ success, message, user }` |
| `GET /api/admin/contests` | None | `contest.findMany` with `_count.entries` | `{ contests }` |
| `POST /api/admin/contests` | `{ title, tier, prizePool, durationDays, allowAi }` | `contest.create` | `{ success, contest }` |
| `GET /api/admin/proofs` | None | `payoutProof.findMany` (latest 6) | `{ proofs }` |
| `POST /api/admin/proofs` | `{ userName, amount, gateway, proofImage, trxId }` | `payoutProof.create` | `{ success, proof }` |
| `GET /api/cron/contests` | Header `Authorization: Bearer <CRON_SECRET>` | Finds expired `ACTIVE` contests; `$transaction` updates winner `walletBalance`/`lifetimeEarned`/`badge`, marks `isWinner`, closes contest, creates next cycle | `{ success, message, resolved }` |

### Expected API Routes Missing from Codebase (Currently Called by Pages)
1. `POST /api/wallet/withdraw` (called in `app/profile/page.tsx`)
2. `POST /api/points/daily` (called in `app/rewards/page.tsx`)
3. `POST /api/admin/payouts` (called in `app/admin/page.tsx`)
4. `POST /api/admin/announcements` (called in `app/admin/page.tsx`)

---

## 3. Environment Keys Required (Names Only — Values Excluded)

- `DATABASE_URL` — PostgreSQL connection string
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — Google OAuth via NextAuth
- `AUTH_SECRET` / `NEXTAUTH_SECRET` — Auth.js JWT signing
- `NEXT_PUBLIC_APP_URL` — Canonical site URL (defaults to `https://picearnhub.vercel.app`)
- `NEXT_PUBLIC_ADSTERRA_DIRECT_LINK` — Adsterra direct verification URL
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID` — Admin Telegram alerts
- `CRON_SECRET` — Authorization bearer token for `/api/cron/contests`
