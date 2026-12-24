import type { DefaultSession } from "next-auth";

import type {
    BackendCookieJar,
    Membership,
    SupportAccess,
    User as AuthUser,
} from "./auth.types";

declare module "next-auth" {
    interface User {
        phone?: string | null;
        isPlatformAdmin?: boolean;
        twoFactorEnabled?: boolean;
        twoFactorRequired?: boolean;
        avatar?: AuthUser["avatar"];
        memberships?: Membership[];
        supportAccess?: SupportAccess[];
        backendCookies?: BackendCookieJar;
    }

    interface Session {
        user: {
            id: string;
            phone: string | null;
            isPlatformAdmin: boolean;
            twoFactorEnabled: boolean;
            twoFactorRequired: boolean;
            avatar: AuthUser["avatar"];
            memberships: Membership[];
            supportAccess: SupportAccess[];
        } & DefaultSession["user"];
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        phone?: string | null;
        isPlatformAdmin?: boolean;
        twoFactorEnabled?: boolean;
        twoFactorRequired?: boolean;
        avatar?: AuthUser["avatar"];
        memberships?: Membership[];
        supportAccess?: SupportAccess[];
        backendCookies?: BackendCookieJar;
    }
}
