import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { hashPassword, verifyPassword } from "../lib/password";
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  resolveDownloadImageUrl,
  toBengaliNumber,
} from "../lib/formatters";
import { PHOTO_CATEGORIES } from "../lib/categories";
import { isBlobUrl, processAndStorePhoto } from "../lib/storage";
import { checkRateLimit } from "../lib/rate-limit";
import { pickNextSponsorDirectLink } from "../lib/ads";
import { classifyTrafficSource, parseUserAgent, sanitizePath } from "../lib/traffic";

test("password hashing produces unique scrypt salts and verifies both scrypt and legacy plaintext", () => {
  const hash1 = hashPassword("SecretPass#123");
  const hash2 = hashPassword("SecretPass#123");

  assert.ok(hash1.startsWith("scrypt$"));
  assert.notEqual(hash1, hash2);
  assert.equal(verifyPassword("SecretPass#123", hash1), true);
  assert.equal(verifyPassword("WrongPass", hash1), false);
  assert.equal(verifyPassword("legacy123", "legacy123"), true);
  assert.equal(verifyPassword("wrong", "legacy123"), false);
  assert.equal(verifyPassword("any", null), false);
});

test("Bengali and English number/date formatters handle normal and edge inputs", () => {
  assert.equal(toBengaliNumber(2026), "২০২৬");
  assert.equal(toBengaliNumber(null), "০");
  assert.equal(formatLocalizedNumber(1250, "bn"), "১,২৫০");
  assert.equal(formatLocalizedNumber(1250, "en"), "1,250");
  assert.equal(formatLocalizedDate("2026-11-30T00:00:00Z", "en").includes("2026"), true);
  assert.equal(formatLocalizedDate("invalid-date", "bn"), "চলমান");
});

test("resolveDownloadImageUrl selects matching tier variant with safe fallback", () => {
  const photo = {
    imageUrl: "https://cdn.example.com/main.webp",
    variants: [
      { tier: "RES_720P", storageKey: "https://cdn.example.com/720p.webp" },
      { tier: "RES_1080P", storageKey: "https://cdn.example.com/1080p.webp" },
    ],
  };

  assert.equal(
    resolveDownloadImageUrl(photo, "720P_WM", "https://fallback"),
    "https://cdn.example.com/720p.webp"
  );
  assert.equal(
    resolveDownloadImageUrl(photo, "1080P", "https://fallback"),
    "https://cdn.example.com/1080p.webp"
  );
  assert.equal(
    resolveDownloadImageUrl({ imageUrl: null, variants: [] }, "2K", "https://fallback"),
    "https://fallback"
  );
});

test("PHOTO_CATEGORIES contains unique category values", () => {
  assert.ok(PHOTO_CATEGORIES.length >= 20);
  const unique = new Set(PHOTO_CATEGORIES.map((c) => c.value));
  assert.equal(unique.size, PHOTO_CATEGORIES.length);
});

test("storage helpers recognize Blob URLs and optimize uploaded image data URIs with sharp", async () => {
  assert.equal(isBlobUrl("https://abc123.public.blob.vercel-storage.com/photos/a.webp"), true);
  assert.equal(isBlobUrl("https://images.unsplash.com/photo-1.jpg"), false);

  const png = await sharp({
    create: { width: 400, height: 300, channels: 3, background: { r: 99, g: 57, b: 223 } },
  })
    .png()
    .toBuffer();

  const origToken = process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  try {
    const res = await processAndStorePhoto({
      imageInput: `data:image/png;base64,${png.toString("base64")}`,
      userId: "user_test",
      title: "Strict Unit Test Photo",
    });
    assert.ok(
      res.imageUrl.startsWith("data:image/webp;base64,") ||
        res.imageUrl.includes(".blob.vercel-storage.com")
    );
  } finally {
    if (origToken !== undefined) process.env.BLOB_READ_WRITE_TOKEN = origToken;
  }

  await assert.rejects(() =>
    processAndStorePhoto({ imageInput: "not-valid-data", userId: "u1", title: "Bad" })
  );
});

test("checkRateLimit enforces quota within window and resets after expiry", () => {
  const key = `unit_test_${Date.now()}`;
  const t0 = 1_700_000_000_000;

  const r1 = checkRateLimit(key, 2, 60_000, t0);
  const r2 = checkRateLimit(key, 2, 60_000, t0 + 1000);
  const r3 = checkRateLimit(key, 2, 60_000, t0 + 2000);
  const rAfter = checkRateLimit(key, 2, 60_000, t0 + 61_000);

  assert.equal(r1.allowed, true);
  assert.equal(r1.remaining, 1);
  assert.equal(r2.allowed, true);
  assert.equal(r2.remaining, 0);
  assert.equal(r3.allowed, false);
  assert.ok(r3.retryAfterSec >= 58);
  assert.equal(rAfter.allowed, true);
});

test("pickNextSponsorDirectLink rotates evenly between Adsterra and Monetag", () => {
  const first = pickNextSponsorDirectLink();
  const second = pickNextSponsorDirectLink();
  const third = pickNextSponsorDirectLink();

  assert.notEqual(first, second);
  assert.equal(third, first);
  assert.ok(second.includes("uplcm.com/4/12400472") || first.includes("uplcm.com/4/12400472"));
});

test("traffic analytics helpers classify sources, parse devices, and sanitize paths", () => {
  assert.equal(
    classifyTrafficSource({ utmSource: "fb", referrer: "https://google.com" }),
    "Facebook"
  );
  assert.equal(
    classifyTrafficSource({ referrer: "https://l.facebook.com/l.php?u=1", siteHost: "picearnhub.vercel.app" }),
    "Facebook"
  );
  assert.equal(
    classifyTrafficSource({ referrer: "https://picearnhub.vercel.app/contests", refCode: "KM123", siteHost: "picearnhub.vercel.app" }),
    "Referral Link"
  );
  assert.equal(classifyTrafficSource({}), "Direct");

  const mobile = parseUserAgent(
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36"
  );
  assert.equal(mobile.deviceType, "Mobile");
  assert.equal(mobile.browser, "Chrome");
  assert.equal(mobile.os, "Android");
  assert.equal(mobile.isBot, false);

  const bot = parseUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)");
  assert.equal(bot.deviceType, "Bot");
  assert.equal(bot.isBot, true);

  assert.equal(sanitizePath("photos/123?utm_source=fb"), "/photos/123");
  assert.equal(sanitizePath(""), "/");
});
