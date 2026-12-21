/**
 * Shared types for the authentication feature.
 * Used across API layer, Server Actions, and hooks.
 */

export interface User {
    id: string;
    name: string | null;
    phone: string | null;
    email: string | null;
    isPlatformAdmin: boolean;
    twoFactorEnabled: boolean;
    twoFactorRequired: boolean;
    avatar?: {
        face?: string | null;
    } | null;
    memberships: Membership[];
    supportAccess: SupportAccess[];
}

export interface Membership {
    id: string;
    role: string;
    organizationId: string;
    joinedAt: string;
}

export interface SupportAccess {
    id: string;
    type: string;
    grantedAt: string;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    code?: "VALIDATION" | "RATE_LIMIT" | "UNAUTHORIZED" | "SERVER_ERROR";
}

export interface LoginResponse {
    authenticated: boolean;
    otpRequired: boolean;
    message: string;
}

export interface RegisterResponse {
    success: boolean;
    pendingApproval: boolean;
    message: string;
}

export interface PasswordResetResponse {
    success: boolean;
    message: string;
}