import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { cookies } from "next/headers";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { creditReferralBonus, findReferrerId } from "@/lib/referral";

const providers: any[] = [
  Credentials({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email = typeof credentials?.email === "string" ? credentials.email.toLowerCase().trim() : "";
      const password = typeof credentials?.password === "string" ? credentials.password : "";
      if (!email || !password) return null;

      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          name: true,
          email: true,
          password: true,
          avatarUrl: true,
          image: true,
        },
      });

      if (!user || !verifyPassword(password, user.password)) {
        return null;
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.avatarUrl || user.image || null,
      };
    },
  }),
];

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

if (googleClientId && googleClientSecret) {
  providers.unshift(
    Google({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  trustHost: true,
  providers,
  events: {
    // গুগল দিয়ে প্রথমবার একাউন্ট খুললে স্বয়ংক্রিয়ভাবে ৫০ পয়েন্ট ও রেফারেল বোনাস
    async createUser({ user }) {
      if (!user.id) return;
      const newUserId = user.id;
      try {
        await prisma.pointTransaction.create({
          data: {
            userId: newUserId,
            amount: 50,
            reason: "SIGNUP_BONUS",
            description: "গুগল সাইন-আপ ওয়েলকাম বোনাস ৫০ পয়েন্ট",
          },
        });

        const cookieStore = await cookies();
        const refCookie = cookieStore.get("picearnhub_ref")?.value;
        const referrerId = await findReferrerId(prisma, refCookie, newUserId);
        if (referrerId) {
          await prisma.user.update({
            where: { id: newUserId },
            data: { referredById: referrerId },
          });
          await creditReferralBonus(prisma, referrerId, user.name || user.email || newUserId);
        }
      } catch (e) {
        console.warn("Points notice:", e);
      }
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: {
            name: true,
            email: true,
            phone: true,
            bio: true,
            location: true,
            avatarUrl: true,
            image: true,
            role: true,
            badge: true,
            pointsBalance: true,
            walletBalance: true,
            pendingPayout: true,
            lifetimeEarned: true,
            referralCode: true,
            lastDailyCheckin: true,
          },
        });
        if (dbUser) {
          session.user.name = dbUser.name;
          session.user.email = dbUser.email;
          session.user.image = dbUser.avatarUrl || dbUser.image;
          (session.user as any).role = dbUser.role;
          (session.user as any).badge = dbUser.badge;
          (session.user as any).phone = dbUser.phone;
          (session.user as any).bio = dbUser.bio;
          (session.user as any).location = dbUser.location;
          (session.user as any).avatarUrl = dbUser.avatarUrl || dbUser.image;
          (session.user as any).pointsBalance = dbUser.pointsBalance;
          (session.user as any).walletBalance = Number(dbUser.walletBalance);
          (session.user as any).pendingPayout = Number(dbUser.pendingPayout);
          (session.user as any).lifetimeEarned = Number(dbUser.lifetimeEarned);
          (session.user as any).referralCode = dbUser.referralCode;
          (session.user as any).lastDailyCheckin = dbUser.lastDailyCheckin?.toISOString() || null;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
});
