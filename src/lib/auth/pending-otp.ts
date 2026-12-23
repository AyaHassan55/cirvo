import "server-only";

import { cookies } from "next/headers";
import { decode, encode, type JWT } from "next-auth/jwt";

import type { BackendCookieJar } from "./auth.types";
import { hasCookies, normalizeCookieJar } from "./backend-cookie";

const PENDING_OTP_COOKIE = "cirvo.otp-pending";
const PENDING_OTP_MAX_AGE = 10 * 60;

function getAuthSecret(): string | undefined {
    return process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
}

function usesSecureCookie(): boolean {
    return (
        process.env.NEXTAUTH_URL?.startsWith("https://") ??
        Boolean(process.env.VERCEL)
    );
}

/**
 * Stores the short-lived backend cookie jar issued by the login step while
 * the user is completing OTP verification. The value is encrypted with the
 * NextAuth secret and kept in an httpOnly cookie.
 */
export async function savePendingOtpCookies(
    backendCookies: BackendCookieJar,
): Promise<void> {
    const normalized = normalizeCookieJar(backendCookies);
    const cookieStore = await cookies();

    if (!hasCookies(normalized)) {
        cookieStore.set(PENDING_OTP_COOKIE, "", {
            httpOnly: true,
            sameSite: "lax",
            secure: usesSecureCookie(),
            path: "/",
            maxAge: 0,
        });
        return;
    }

    const secret = getAuthSecret();
    if (!secret) {
        throw new Error("AUTH_SECRET is not configured");
    }

    const token = await encode({
        token: {
            sub: "pending-login-otp",
            backendCookies: normalized,
        } as JWT,
        secret,
        maxAge: PENDING_OTP_MAX_AGE,
    });

    cookieStore.set(PENDING_OTP_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: usesSecureCookie(),
        path: "/",
        maxAge: PENDING_OTP_MAX_AGE,
    });
}

export async function readPendingOtpCookies(): Promise<BackendCookieJar> {
    const secret = getAuthSecret();
    if (!secret) {
        return {};
    }

    const cookieStore = await cookies();
    const rawToken = cookieStore.get(PENDING_OTP_COOKIE)?.value;
    if (!rawToken) {
        return {};
    }

    try {
        const payload = await decode({ token: rawToken, secret });
        return normalizeCookieJar(payload?.backendCookies);
    } catch {
        return {};
    }
}

export async function clearPendingOtpCookies(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set(PENDING_OTP_COOKIE, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: usesSecureCookie(),
        path: "/",
        maxAge: 0,
    });
}
