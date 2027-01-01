/**
 * Core user and session types derived from backend API responses.
 * These types are shared between the API layer, NextAuth, and the UI.
 */

export interface User {
    id: string;
    name: string | null;
    phone: string | null;
    email: string | null;
    isPlatformAdmin: boolean;
    twoFactorEnabled: boolean;
    twoFactorRequired: boolean;
    avatar?: Avatar | null;
    memberships: Membership[];
    supportAccess: SupportAccess[];
}

export interface Avatar {
    face?: string | null;
    // Additional avatar fields can be added here
}

/**
 * Organization membership roles recognized by the backend
 * (`memberships[].role`). These map 1:1 onto the dashboard route segments
 * (`/admin`, `/mentor`, `/student`).
 */
export type OrganizationRole = "admin" | "mentor" | "student";

/**
 * Membership lifecycle states reported by the backend
 * (`memberships[].status`). Only `active` memberships grant dashboard access.
 */
export type MembershipStatus =
    | "active"
    | "invited"
    | "suspended"
    | "deactivated";

export interface Membership {
    id: string;
    role: string;
    organizationId: string;
    joinedAt: string;
    /** Backend membership status; undefined only for legacy payloads. */
    status?: MembershipStatus;
    // Additional membership fields
}

export interface SupportAccess {
    id: string;
    type: string;
    grantedAt: string;
    // Additional support access fields
}

export interface SessionRecord {
    id: string;
    ipAddress: string;
    userAgent: string;
    lastActiveAt: string;
    current: boolean;
}

export interface AuthError {
    message: string;
    field?: string[];
    code?:
        | "VALIDATION"
        | "RATE_LIMIT"
        | "UNAUTHORIZED"
        | "FORBIDDEN"
        | "SERVER_ERROR"
        | "NETWORK_ERROR";
}

export interface LoginResponse {
    data: User;
    /** @deprecated Use the NextAuth session instead */
    token?: string;
}

export interface MeResponse {
    data: User;
}

export interface RateLimitError extends AuthError {
    code: "RATE_LIMIT";
    retryAfter?: number;
}

export interface ValidationError extends AuthError {
    code: "VALIDATION";
    errors: Record<string, string[]>;
}

/**
 * Backend session cookies captured from Set-Cookie headers and forwarded on
 * subsequent server-side API requests. Stored only in encrypted httpOnly
 * NextAuth state, never exposed to the browser or client session payload.
 */
export type BackendCookieJar = Record<string, string>;