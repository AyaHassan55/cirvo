import type { DefaultSession } from "next-auth";

import type {
    BackendCookieJar,
    Membership,
    OrganizationRole,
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
            /**
             * Organization role derived from the active membership
             * (`admin` | `mentor` | `student`). `null` when the account has
             * no eligible membership — never defaults to `admin`.
             */
            role: OrganizationRole | null;
            /** Organization id of the membership the role was resolved from. */
            activeOrganizationId: string | null;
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
        /** Organization role persisted at login/OTP time; `null` = no access. */
        role?: OrganizationRole | null;
        activeOrganizationId?: string | null;
    }
}
