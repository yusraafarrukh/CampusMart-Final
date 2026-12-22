import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
  type SessionRole,
} from "./session";

const BCRYPT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function setSessionCookie(user: {
  id: string;
  email: string;
  name: string;
  role: SessionRole;
}): Promise<void> {
  const token = await signSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: SessionRole;
  vendor: {
    id: string;
    slug: string;
    name: string;
    status: "PENDING" | "APPROVED" | "SUSPENDED";
  } | null;
}

/**
 * Fetches the authenticated user directly from PostgreSQL so role updates or
 * vendor suspensions take effect immediately regardless of cookie age.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      vendor: {
        select: {
          id: true,
          slug: true,
          name: true,
          status: true,
        },
      },
    },
  });

  if (!user) return null;
  return user;
}

export async function requireAuth(nextPath?: string): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    const query = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/login${query}`);
  }
  return user;
}

export async function requireRole(
  allowedRoles: SessionRole[],
  nextPath?: string,
): Promise<AuthUser> {
  const user = await requireAuth(nextPath);
  if (!allowedRoles.includes(user.role)) {
    redirect(user.role === "VENDOR" ? "/vendor/dashboard" : user.role === "ADMIN" ? "/admin" : "/account");
  }
  return user;
}

// Simple in-memory sliding-window rate limiter for login/register attempts
const RATE_WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 12;
const attemptsMap = new Map<string, number[]>();

export function checkAuthRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const recent = (attemptsMap.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    attemptsMap.set(key, recent);
    return { allowed: false, retryAfterSec };
  }
  recent.push(now);
  attemptsMap.set(key, recent);
  return { allowed: true, retryAfterSec: 0 };
}
