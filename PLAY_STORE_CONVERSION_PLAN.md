# PicEarnHub – Google Play Store App Conversion Plan (`PLAY_STORE_CONVERSION_PLAN.md`)

**Target URL:** `https://picearnhub.vercel.app`  
**Status:** Saved for next phase (no app code changes applied yet).

---

## 1. Already Ready in Codebase
- **Web App Manifest:** `app/manifest.ts` (`/manifest.webmanifest`, `display: "standalone"`, `theme_color: "#6339DF"`, `background_color: "#f7f6fc"`, `lang: "bn"`)
- **App Icons:** `app/icon.png` (`512x512`) and `app/apple-icon.png` (`180x180`)
- **Privacy Policy URL:** `/privacy` (`app/privacy/page.tsx`)
- **Terms of Service URL:** `/terms` (`app/terms/page.tsx`)
- **Contact & Support URL:** `/contact` (`app/contact/page.tsx`, `picearnhub@gmail.com`, WhatsApp `+8801935661052`)
- **Admin Content Moderation:** `/admin` (`PHOTOS` approve/reject/delete & `USERS` management)

---

## 2. Recommended Conversion Path

### Option A: TWA (Trusted Web Activity) via PWABuilder *(Recommended First)*
- Wraps `https://picearnhub.vercel.app` into a lightweight (~1–2 MB) `.aab` Android App Bundle without maintaining separate app code.
- Uses Chrome Custom Tabs engine, so **Google OAuth login works normally** (avoids `"disallowed_useragent"` WebView blocks).
- Automatic live updates whenever the web app deploys.

### Option B: Capacitor *(If Native SDKs Needed Later)*
- Use if switching in-app ads to **Google AdMob SDK**, adding **Firebase Push Notifications**, or deep native camera/share integrations.

---

## 3. Code & Policy Checklist Before Play Store Submission

1. **Offline Service Worker (`public/sw.js`):**
   - Register a lightweight Service Worker + offline fallback screen for TWA/PWABuilder compliance.
2. **Digital Asset Links (`public/.well-known/assetlinks.json`):**
   - Add Android package name + Play signing SHA-256 fingerprint so TWA launches fullscreen without the browser address bar.
3. **Mandatory Account Deletion (`/profile` + `/api/user/delete` or request flow):**
   - Google Play requires an in-app account deletion option (plus a public deletion info/URL) for apps supporting account creation.
4. **Mandatory UGC Safety (`Report Photo` button):**
   - Add a `Report Photo` button in photo cards / lightbox / `/photos/[id]` connected to `FLAGGED` status in PostgreSQL (`PhotoStatus.FLAGGED`) and Telegram admin alert (`lib/telegram.ts`), so admin can review/reject/delete from `/admin`.
5. **Play Store Ad Safety Mode (Critical):**
   - Disable/hide Adsterra pop-under/direct-link/gambling banners inside the Play Store app shell (e.g., detect TWA `?source=twa` / installed standalone mode or swap to Google AdMob / safe house banners) while keeping regular web monetization intact.

---

## 4. Play Console Account & Launch Requirements
- **Google Play Console Registration:** One-time **$25 USD** developer fee (requires an international Visa/Mastercard).
- **Personal Account Closed Testing:** Minimum **12 testers opted-in for 14 continuous days** before applying for Production access.
- **Play Store Listing Assets Needed:** Feature graphic (`1024x500`), mobile/tablet screenshots, Bengali + English short & full descriptions, Data Safety form, Content Rating questionnaire.
