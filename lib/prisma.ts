import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/**
 * Retries transient database initialization/connection errors (such as
 * Neon serverless compute waking up from auto-suspend).
 */
export async function withDbRetry<T>(
  operation: () => Promise<T>,
  retries: number = 2,
  delayMs: number = 1500
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await operation();
    } catch (error: any) {
      lastError = error;
      const msg = String(error?.message || "");
      const isColdWake =
        error?.name === "PrismaClientInitializationError" ||
        msg.includes("Can't reach database server") ||
        msg.includes("ECONNRESET");
      if (!isColdWake || attempt === retries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}
