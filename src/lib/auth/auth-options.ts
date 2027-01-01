
import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions, User as NextAuthUser } from "next-auth";

import type { BackendCookieJar, User } from "./auth.types";
import {
    AuthApiError,
    login,
    normalizeBackendUser,
    verifyLoginOtp,
} from "./api-client";
import { normalizeCookieJar } from "./backend-cookie";
import {
    clearPendingOtpCookies,
    readPendingOtpCookies,
    savePendingOtpCookies,
} from "./pending-otp";
import { resolveOrganizationRole } from "./roles";

export const AUTH_ERROR_CODES = {
    otpRequired: "OTP_REQUIRED",
    invalidCredentials: "INVALID_CREDENTIALS",
    accountForbidden: "ACCOUNT_FORBIDDEN",
    rateLimited: "RATE_LIMITED",
    networkError: "NETWORK_ERROR",
    serverError: "SERVER_ERROR",
    invalidResponse: "LOGIN_RESPONSE_INVALID",
} as const;

function mapLoginError(error: unknown): Error {
    if (
        error instanceof Error &&
        (error.message === AUTH_ERROR_CODES.otpRequired ||
            error.message === AUTH_ERROR_CODES.invalidResponse)
    ) {
        return error;
    }

    if (error instanceof AuthApiError) {
        if (process.env.NODE_ENV === "development") {
            console.error("[NextAuth] Login failed", {
                code: error.code,
                status: error.status,
                message: error.message,
                errors: error.errors,
            });
        }

        switch (error.code) {
            case "VALIDATION":
            case "UNAUTHORIZED":
                return new Error(AUTH_ERROR_CODES.invalidCredentials);
            case "FORBIDDEN":
                return new Error(AUTH_ERROR_CODES.accountForbidden);
            case "RATE_LIMIT":
                return new Error(AUTH_ERROR_CODES.rateLimited);
            case "NETWORK_ERROR":
                return new Error(AUTH_ERROR_CODES.networkError);
            default:
                return new Error(AUTH_ERROR_CODES.serverError);
        }
    }

    if (error instanceof Error && error.message === "Invalid phone number") {
        return new Error(AUTH_ERROR_CODES.invalidCredentials);
    }

    console.error("[NextAuth] Unexpected login error", error);
    return new Error(AUTH_ERROR_CODES.serverError);
}

function toNextAuthUser(
    value: unknown,
    backendCookies: BackendCookieJar,
): NextAuthUser | null {
    const user: User | null = normalizeBackendUser(value);
    if (!user) {
        return null;
    }

    return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.avatar?.face ?? null,
        phone: user.phone,
        isPlatformAdmin: user.isPlatformAdmin,
        twoFactorEnabled: user.twoFactorEnabled,
        twoFactorRequired: user.twoFactorRequired,
        avatar: user.avatar ?? null,
        memberships: user.memberships,
        supportAccess: user.supportAccess,
        backendCookies,
    };
}

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            id: "credentials",
            name: "Credentials",
            credentials: {
                phone: { label: "Phone", type: "tel" },
                country: { label: "Country", type: "text" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.phone || !credentials.password) {
                    return null;
                }

                const country = credentials.country || "EG";

                try {
                    const result = await login(
                        credentials.phone,
                        country,
                        credentials.password,
                    );

                    if (result.status === "otp_required") {
                        await savePendingOtpCookies(result.backendCookies);
                        throw new Error(AUTH_ERROR_CODES.otpRequired);
                    }

                    await clearPendingOtpCookies();

                    const user = toNextAuthUser(
                        result.user,
                        result.backendCookies,
                    );
                    if (!user) {
                        throw new Error(AUTH_ERROR_CODES.invalidResponse);
                    }

                    return user;
                } catch (error) {
                    throw mapLoginError(error);
                }
            },
        }),
        CredentialsProvider({
            id: "otp",
            name: "One-time code",
            credentials: {
                code: { label: "Verification code", type: "text" },
            },
            async authorize(credentials) {
                if (!credentials?.code) {
                    return null;
                }

                try {
                    const pendingCookies = await readPendingOtpCookies();
                    const result = await verifyLoginOtp(
                        credentials.code,
                        pendingCookies,
                    );
                    if (result.status !== "verified") {
                        return null;
                    }

                    const user = toNextAuthUser(
                        result.data,
                        result.backendCookies,
                    );
                    if (!user) {
                        return null;
                    }

                    await clearPendingOtpCookies();
                    return user;
                } catch (error) {
                    throw mapLoginError(error);
                }
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.sub = user.id;
                token.phone = user.phone ?? null;
                token.isPlatformAdmin = user.isPlatformAdmin === true;
                token.twoFactorRequired = user.twoFactorRequired === true;
                token.twoFactorEnabled = user.twoFactorEnabled === true;
                token.avatar = user.avatar ?? null;
                token.memberships = user.memberships ?? [];
                token.supportAccess = user.supportAccess ?? [];

                // Derive the organization role from the backend memberships.
                // `is_platform_admin` is deliberately NOT treated as an
                // organization role, and there is no fallback to "admin":
                // accounts without an eligible membership get `null`.
                const resolved = resolveOrganizationRole(token.memberships);
                token.role = resolved?.role ?? null;
                token.activeOrganizationId =
                    resolved?.membership.organizationId ?? null;

                token.backendCookies = normalizeCookieJar(
                    user.backendCookies,
                );
            }

            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.sub ?? "";
                session.user.phone = token.phone ?? null;
                session.user.isPlatformAdmin = token.isPlatformAdmin ?? false;
                session.user.twoFactorRequired =
                    token.twoFactorRequired ?? false;
                session.user.twoFactorEnabled =
                    token.twoFactorEnabled ?? false;
                session.user.avatar = token.avatar ?? null;
                session.user.memberships = token.memberships ?? [];
                session.user.supportAccess = token.supportAccess ?? [];
                session.user.role = token.role ?? null;
                session.user.activeOrganizationId =
                    token.activeOrganizationId ?? null;
            }

            return session;
        },
    },
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60,
    },
    secret: process.env.AUTH_SECRET,
    debug: process.env.NODE_ENV === "development",
};
