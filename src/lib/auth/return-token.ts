/**
 * Returns the user from the verified NextAuth session.
 */
import "server-only";

import { getServerSession } from "next-auth/next";

import { authOptions } from "./auth-options";
import type { User } from "./auth.types";

export async function returnToken(): Promise<User | null> {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return null;
    }

    return {
        ...session.user,
        name: session.user.name ?? null,
        email: session.user.email ?? null,
        phone: session.user.phone ?? null,
    };
}

/**
 * Get the current user session from NextAuth cookies.
 * This is a lower-level function for features that need direct session access.
 *
 * @returns The NextAuth session object, or null if not authenticated
 */
export async function getSession(): Promise<
    Awaited<ReturnType<typeof getServerSession>>
> {
    return getServerSession(authOptions);
}