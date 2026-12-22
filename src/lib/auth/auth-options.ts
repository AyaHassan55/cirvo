

import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions, User as NextAuthUser } from "next-auth";

import type { User } from "./auth.types";
import { AuthApiError, login, verifyLoginOtp } from "./api-client";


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

type BackendLoginUser = {
    id: string;
    name?: string | null;
    phone?: string | null;
    email?: string | null;
    is_platform_admin?: boolean;
    isPlatformAdmin?: boolean;
    two_factor_enabled?: boolean;
    twoFactorEnabled?: boolean;
    two_factor_required?: boolean;
    twoFactorRequired?: boolean;
    avatar?: User["avatar"];
    memberships?: User["memberships"];
    support_access?: User["supportAccess"];
    supportAccess?: User["supportAccess"];
};

function isBackendLoginUser(value: unknown): value is BackendLoginUser {
    if (
        typeof value !== "object" ||
        value === null ||
        !("id" in value) ||
        typeof value.id !== "string" ||
        value.id.length === 0
    ) {
        return false;
    }

    return true;
}

function toNextAuthUser(value: unknown): NextAuthUser | null {
    if (!isBackendLoginUser(value)) {
        return null;
    }

    const user = value;

    return {
        id: user.id,
        name: user.name ?? null,
        email: user.email ?? null,
        image: user.avatar?.face ?? null,
        phone: user.phone ?? null,
        isPlatformAdmin:
            user.is_platform_admin === true || user.isPlatformAdmin === true,
        twoFactorEnabled:
            user.two_factor_enabled === true || user.twoFactorEnabled === true,
        twoFactorRequired:
            user.two_factor_required === true || user.twoFactorRequired === true,
        avatar: user.avatar ?? null,
        memberships: Array.isArray(user.memberships) ? user.memberships : [],
        supportAccess: Array.isArray(user.support_access)
            ? user.support_access
            : Array.isArray(user.supportAccess)
              ? user.supportAccess
              : [],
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

                try {
                    const result = await login(
                        credentials.phone,
                        credentials.country || "EG",
                        credentials.password,
                    );

                    if (result.status === "otp_required") {
                        throw new Error(AUTH_ERROR_CODES.otpRequired);
                    }

                    const user = toNextAuthUser(result.user);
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

                const result = await verifyLoginOtp(credentials.code);
                if (result.status !== "verified") {
                    return null;
                }

                return toNextAuthUser(result.data);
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
            }

            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.sub ?? "";
                session.user.phone = token.phone ?? null;
                session.user.isPlatformAdmin = token.isPlatformAdmin ?? false;
                session.user.twoFactorRequired = token.twoFactorRequired ?? false;
                session.user.twoFactorEnabled = token.twoFactorEnabled ?? false;
                session.user.avatar = token.avatar ?? null;
                session.user.memberships = token.memberships ?? [];
                session.user.supportAccess = token.supportAccess ?? [];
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
