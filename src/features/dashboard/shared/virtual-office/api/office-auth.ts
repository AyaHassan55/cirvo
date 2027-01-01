import "server-only";

import { returnToken } from "@/lib/auth/return-token";
import { resolveOrganizationRole } from "@/lib/auth/roles";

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

    // Same eligibility rules as the dashboard guards: an active membership
    // with a recognized role — never derived from `is_platform_admin`.
    const resolved = resolveOrganizationRole(user.memberships);
    if (!resolved || !resolved.membership.organizationId) {
        return {
            ok: false,
            error: {
                code: "NO_ORGANIZATION",
                message: "No organization is linked to this account.",
            },
        };
    }

    const role: OfficeMemberRole = resolved.role;

    return {
        ok: true,
        context: {
            userId: user.id,
            userName: user.name?.trim() || user.email?.trim() || user.phone || "",
            organizationId: resolved.membership.organizationId,
            role,
            canManageMeeting: (OFFICE_HOST_ROLES as readonly string[]).includes(
                role,
            ),
        },
    };
}
