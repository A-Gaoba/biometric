import type { SessionOptions } from "iron-session";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export interface SessionData {
  userId?: string;
  userEmail?: string;
  userName?: string;
  // Temporary during WebAuthn registration / login flows
  challenge?: string;
  pendingUserId?: string;
}

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET as string,
  cookieName: "hemyar_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
};

/**
 * Returns the iron-session for the current request.
 * Works in both Route Handlers and Server Components in Next.js 15+.
 */
export async function getSession() {
  // In Next.js 15+, cookies() is async. We cast to `any` because
  // iron-session's CookieStore type predates the Next.js 15 ReadonlyRequestCookies type,
  // but the two are structurally compatible at runtime.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return getIronSession<SessionData>((await cookies()) as any, sessionOptions);
}
