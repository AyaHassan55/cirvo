import "server-only";

import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions, User as NextAuthUser } from "next-auth";

import type { User } from "./auth.types";
import { login, verifyLoginOtp } from "./api-client";

function toNextAuthUser(user: User | null | undefined): NextAuthUser | null {
    if (!user || typeof user.id !== "string" || user.id.length === 0) {
        return null;
    }

    return {
        id: user.id,
        name: user.name ?? null,
        email: user.email ?? null,
        image: user.avatar?.face ?? null,
        phone: user.phone ?? null,
        isPlatformAdmin: user.isPlatformAdmin === true,
        twoFactorEnabled: user.twoFactorEnabled === true,
        twoFactorRequired: user.twoFactorRequired === true,
        avatar: user.avatar ?? null,
        memberships: Array.isArray(user.memberships) ? user.memberships : [],
        supportAccess: Array.isArray(user.supportAccess) ? user.supportAccess : [],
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

                const result = await login(
                    credentials.phone,
                    credentials.country || "EG",
                    credentials.password,
                );
                console.log("Login result:", result);
                if (result.status === "otp_required") {
                    throw new Error("OTP_REQUIRED");
                }

                if (result.status !== "success") {
                    return null;
                }

                const user = toNextAuthUser(result.data?.data);
                if (!user) {
                    throw new Error("LOGIN_RESPONSE_INVALID");
                }

                return user;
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
