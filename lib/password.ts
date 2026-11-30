import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

const PREFIX = "scrypt$";

export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(plain, salt, 64).toString("hex");
  return `${PREFIX}${salt}$${derived}`;
}

export function verifyPassword(plain: string, stored: string | null | undefined): boolean {
  if (!stored || !plain) return false;
  if (stored.startsWith(PREFIX)) {
    const parts = stored.split("$");
    if (parts.length !== 3) return false;
    const [, salt, hashHex] = parts;
    const expectedBuf = Buffer.from(hashHex, "hex");
    const derivedBuf = scryptSync(plain, salt, 64);
    if (expectedBuf.length !== derivedBuf.length) return false;
    return timingSafeEqual(expectedBuf, derivedBuf);
  }
  // Backward compatibility for legacy accounts created before hashing
  return stored === plain;
}
