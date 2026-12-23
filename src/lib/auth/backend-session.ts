import "server-only";

import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";

import type { BackendCookieJar } from "./auth.types";
import { normalizeCookieJar } from "./backend-cookie";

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
 * Reads the backend session cookie jar from the encrypted NextAuth JWT.
 * The jar is never copied to the client-visible NextAuth session.
 */
export async function getBackendCookies(): Promise<BackendCookieJar> {
    const secret = getAuthSecret();
    if (!secret) {
        return {};
    }

    const [cookieStore, headerStore] = await Promise.all([
        cookies(),
        headers(),
    ]);

    const token = await getToken({
        req: {
            headers: headerStore,
            cookies: cookieStore,
        } as unknown as Parameters<typeof getToken>[0]["req"],
        secret,
        secureCookie: usesSecureCookie(),
    });

    return normalizeCookieJar(token?.backendCookies);
}
