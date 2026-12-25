import "server-only";

import { returnToken } from "@/lib/auth/return-token";

import { OFFICE_HOST_ROLES } from "../config/virtual-office.config";
import type {
    OfficeActionError,
    OfficeMemberRole,
} from "../types/office-api.types";

export interface OfficeMemberContext {
    userId: string;
    userName: string;
    organizationId: string;
    role: OfficeMemberRole;
    canManageMeeting: boolean;
}

export type OfficeMemberContextResult =
    | { ok: true; context: OfficeMemberContext }
    | { ok: false; error: OfficeActionError };

const MEMBER_ROLES: readonly OfficeMemberRole[] = [
    "admin",
    "mentor",
    "student",
];

function normalizeRole(value: string): OfficeMemberRole | null {
    const role = value.trim().toLowerCase();
    return (MEMBER_ROLES as readonly string[]).includes(role)
        ? (role as OfficeMemberRole)
        : null;
}

export async function resolveOfficeMember(): Promise<OfficeMemberContextResult> {
    const user = await returnToken();
    if (!user) {
        return {
            ok: false,
            error: {
                code: "UNAUTHORIZED",
                message: "Session expired. Please log in again.",
                status: 401,
            },
        };
    }

    const membership = user.memberships?.find((item) =>
        Boolean(normalizeRole(item.role)),
    );
    if (!membership?.organizationId) {
        return {
            ok: false,
            error: {
                code: "NO_ORGANIZATION",
                message: "No organization is linked to this account.",
            },
        };
    }

    const role = normalizeRole(membership.role);
    if (!role) {
        return {
            ok: false,
            error: {
                code: "FORBIDDEN",
                message: "You do not have access to the virtual office.",
                status: 403,
            },
        };
    }

    return {
        ok: true,
        context: {
            userId: user.id,
            userName: user.name?.trim() || user.email?.trim() || user.phone || "",
            organizationId: membership.organizationId,
            role,
            canManageMeeting: (OFFICE_HOST_ROLES as readonly string[]).includes(
                role,
            ),
        },
    };
}
