import "server-only";

import { cookies } from "next/headers";

import type { GuestRequestAuth } from "@/lib/auth/api-client";

import { VIRTUAL_OFFICE_CONFIG } from "../config/virtual-office.config";

export interface GuestSessionResult {
    authenticated: boolean;
    auth?: GuestRequestAuth;
}

/**
 * Isolated guest session credential resolver.
 *
 * NOTE: No guest-session/admission API existed in the repository when this
 * integration was written. This resolver only validates that a guest session
 * credential is present in an httpOnly cookie and forwards it to the existing
 * `/guest/*` endpoints; it never invents a guest endpoint or bypasses backend
 * admission checks.
 */
export async function getGuestSessionAuth(): Promise<GuestSessionResult> {
    const cookieStore = await cookies();
    const sessionCredential = cookieStore
        .get(VIRTUAL_OFFICE_CONFIG.guestSessionCookieName)
        ?.value?.trim();

    if (!sessionCredential) {
        return { authenticated: false };
    }

    return {
        authenticated: true,
        auth: { accessToken: sessionCredential },
    };
}
