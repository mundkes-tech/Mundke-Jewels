import "server-only";
import bcrypt from "bcryptjs";
import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { User } from "@/models/User";
import { loginSchema } from "@/lib/account";
import { dbConnect } from "@/lib/db";

/*
 * Auth.js (next-auth v5): email + password (Credentials provider) with
 * stateless JWT sessions in an encrypted, httpOnly cookie signed with
 * AUTH_SECRET. The token carries only the user's id, name and email; the
 * password hash never leaves MongoDB queries that explicitly ask for it.
 *
 * Rate limiting and the friendly, non-revealing error messages live in the
 * server actions (lib/actions/auth.ts), which call signIn().
 */

declare module "next-auth" {
  interface Session {
    user: { id: string } & DefaultSession["user"];
  }
}

/**
 * Compared against when no account matches, so a wrong email takes as long as
 * a wrong password (no timing hint about which emails are registered).
 */
const DUMMY_HASH = "$2b$12$3tqHvDOoL.NrGbuD7ZwJN.Tx9z6KwbIRYbV23djEuWRulmKJribE.";

export const BCRYPT_COST = 12;

export const { handlers, auth, signIn, signOut, unstable_update: updateSession } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        await dbConnect();
        const user = await User.findOne({ email }).select("+passwordHash").lean();
        const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !ok) return null;

        return { id: String(user._id), name: user.name, email: user.email };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.sub = user.id;
        token.name = user.name;
        token.email = user.email;
      }
      // Profile edits (updateSession({ user: { name } })) refresh the name in the cookie.
      if (trigger === "update") {
        const name = (session as { user?: { name?: unknown } } | undefined)?.user?.name;
        if (typeof name === "string" && name.trim()) token.name = name.trim().slice(0, 80);
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      session.user.name = token.name ?? session.user.name;
      session.user.email = token.email ?? session.user.email;
      return session;
    },
  },
});

/** The signed-in user ({ id, name, email }) or null (also on a bad or expired cookie). */
export async function currentUser(): Promise<{ id: string; name: string; email: string } | null> {
  try {
    // Request-time only: Auth.js uses crypto, which must not run while prerendering.
    await connection();
    const session = await auth();
    const u = session?.user;
    if (!u?.id || !u.email) return null;
    return { id: u.id, name: u.name ?? "", email: u.email };
  } catch (error) {
    unstable_rethrow(error); // prerender bail-outs must propagate
    return null;
  }
}
