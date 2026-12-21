/**
 * Authentication guards for route protection.
 *
 * These functions provide server-side protection for Next.js App Router routes.
 * They should be used in route handlers, middleware, or server components.
 *
 * Important: All checks are performed on the server. Never rely on client-side
 * checks as the sole authorization mechanism. Backend authorization remains
 * the source of truth.
 */

import "server-only";

import { returnToken } from "./return-token";
import type { User } from "./auth.types";

/**
 * Checks if the current user is authenticated.
 * Returns true if the user has a valid session.
 *
 * @returns Promise resolving to boolean
 */
export async function authenticate(): Promise<User | null> {
    const user = await returnToken();
    return user;
}

/**
 * Guard for protected routes.
 * Returns a redirect target if the user is not authenticated.
 *
 * @param redirectTo - Optional custom redirect URL (defaults to /login)
 * @returns The authenticated user or an unauthenticated result.
 */
export async function requireAuth(
    redirectTo = "/login",
) {
    const user = await returnToken();

    if (!user || !user.id) {
        // Return a result object instead of throwing in SSG context
        // The calling route handler can decide how to handle redirect
        return { notAuthenticated: true, redirectTo };
    }

    return { notAuthenticated: false, user };
}

/**
 * Guard for guest-only routes (e.g., login, register).
 * Redirects authenticated users away.
 *
 * @param redirectTo - URL to redirect authenticated users to (defaults to /dashboard)
 * @returns Promise resolving to { alreadyAuthenticated: boolean; user?: User }
 */
export async function requireGuest(
    redirectTo = "/dashboard",
) {
    const user = await returnToken();

    if (user && user.id) {
        return { alreadyAuthenticated: true, user };
    }

    return { alreadyAuthenticated: false };
}

/**
 * Guard for OTP verification pending state.
 * Prevents access to protected pages while OTP verification is in progress.
 *
 * @param otpSessionId - Optional OTP session ID if verification is in progress
 * @returns Promise resolving to { canAccess: boolean; redirectTo?: string }
 */
export async function requireOtpVerified(
    otpSessionId?: string,
) {
    const user = await returnToken();

    // If user is already fully authenticated, they can access
    if (user && user.id) {
        return { canAccess: true };
    }

    // If OTP verification is pending (we have a session ID indicating 2FA flow),
    // allow access to the OTP verification screen but not beyond
    if (otpSessionId) {
        return {
            canAccess: false,
            redirectTo: `/auth/verify-otp?session=${otpSessionId}`,
        };
    }

    // No user and no OTP session - redirect to login
    return {
        canAccess: false,
        redirectTo: "/login",
    };
}

/**
 * Check if the user has platform admin role.
 * This is a frontend check only - backend authorization is the source of truth.
 *
 * @param user - Optional user object (defaults to current session)
 * @returns Whether the user is a platform admin
 */
export function isPlatformAdmin(
    user?: User,
): Promise<boolean> {
    return (user ? Promise.resolve(user) : returnToken()).then(
        (currentUser) => currentUser?.isPlatformAdmin === true,
    );
}

/**
 * Check if the user has any membership in an organization.
 *
 * @param user - Optional user object (defaults to current session)
 * @returns Whether the user has memberships
 */
export function hasOrganizationMembership(
    user?: User,
): Promise<boolean> {
    return (user ? Promise.resolve(user) : returnToken()).then(
        (currentUser) =>
            Array.isArray(currentUser?.memberships) &&
            currentUser.memberships.length > 0,
    );
}

/**
 * Get the user's primary organization ID, if any.
 *
 * @param user - Optional user object (defaults to current session)
 * @returns Organization ID or null
 */
export function getPrimaryOrganizationId(
    user?: User,
): Promise<string | null> {
    return (user ? Promise.resolve(user) : returnToken()).then(
        (currentUser) => currentUser?.memberships[0]?.organizationId ?? null,
    );
}

/**
 * Validate that a session is still active and not expired.
 * Can be used before rendering protected content.
 *
 * @returns Promise resolving to { valid: boolean; user?: User; error?: string }
 */
export async function validateSession(): Promise<{
    valid: boolean;
    user?: User | null;
    error?: string;
}> {
    const user = await returnToken();
    return user
        ? { valid: true, user }
        : { valid: false, user: null, error: "Session expired" };
}