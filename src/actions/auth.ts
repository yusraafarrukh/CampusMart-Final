"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  checkAuthRateLimit,
  clearSessionCookie,
  hashPassword,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { sanitizeNextPath, slugify } from "@/lib/format";
import { loginSchema, registerSchema } from "@/lib/validation";
import { logger } from "@/lib/logger";

export interface AuthActionState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

async function getClientKey(email: string): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return `${forwarded}:${email.toLowerCase()}`;
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const rateKey = await getClientKey(parsed.data.email);
  const limit = checkAuthRateLimit(rateKey);
  if (!limit.allowed) {
    logger.warn("auth_rate_limited", { email: parsed.data.email });
    return {
      error: `Too many sign-in attempts. Please wait ${limit.retryAfterSec} seconds.`,
    };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      passwordHash: true,
    },
  });

  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    logger.warn("auth_login_failed", { email: parsed.data.email });
    return { error: "Invalid email or password." };
  }

  await setSessionCookie({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  logger.info("auth_login_success", { userId: user.id, role: user.role });

  const defaultTarget =
    user.role === "ADMIN"
      ? "/admin"
      : user.role === "VENDOR"
        ? "/vendor/dashboard"
        : "/account";

  const target = sanitizeNextPath(parsed.data.next, defaultTarget);
  redirect(target);
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    accountType: formData.get("accountType") ?? "BUYER",
    storeName: formData.get("storeName") ?? undefined,
    storeDescription: formData.get("storeDescription") ?? undefined,
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    return {
      error: "Please review your registration details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (parsed.data.accountType === "VENDOR") {
    if (!parsed.data.storeName || parsed.data.storeName.trim().length < 2) {
      return {
        error: "Please enter a store name for your vendor storefront.",
        fieldErrors: { storeName: ["Store name must be at least 2 characters."] },
      };
    }
  }

  const rateKey = await getClientKey(parsed.data.email);
  const limit = checkAuthRateLimit(rateKey);
  if (!limit.allowed) {
    return {
      error: `Too many requests. Please wait ${limit.retryAfterSec} seconds.`,
    };
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });

  if (existing) {
    return {
      error: "An account with this email already exists.",
      fieldErrors: { email: ["Email is already registered."] },
    };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const isVendor = parsed.data.accountType === "VENDOR";

  const createdUser = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        role: isVendor ? "VENDOR" : "BUYER",
      },
      select: { id: true, email: true, name: true, role: true },
    });

    if (isVendor && parsed.data.storeName) {
      const baseSlug = slugify(parsed.data.storeName) || "vendor";
      const slug = `${baseSlug}-${user.id.slice(-5)}`;
      await tx.vendor.create({
        data: {
          ownerId: user.id,
          name: parsed.data.storeName.trim(),
          slug,
          description:
            parsed.data.storeDescription?.trim() ||
            "Student-operated storefront on CampusMart.",
          status: "PENDING",
        },
      });
    }

    return user;
  });

  await setSessionCookie(createdUser);
  logger.info("auth_register_success", {
    userId: createdUser.id,
    role: createdUser.role,
  });

  const fallback = isVendor ? "/vendor/dashboard" : "/account";
  const target = sanitizeNextPath(parsed.data.next, fallback);
  redirect(target);
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/");
}
