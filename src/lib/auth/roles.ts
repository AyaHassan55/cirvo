/**
 * Server-safe helpers that derive the authenticated user's organization role
 * from the backend membership list (`memberships[]` on the login/`/me`
 * payload).
 *
 * Rules (see task constraints):
 * - The role comes from an organization membership, never from
 *   `is_platform_admin` and never from the email/phone.
 * - Only memberships with a recognized role AND an `active` status (or a
 *   missing status on legacy payloads) are eligible.
 * - No fallback role is ever produced: if nothing qualifies, the result is
 *   `null` and the caller must treat the user as having no dashboard access.
 * - When several eligible memberships exist, an explicitly selected
 *   organization id wins; otherwise the primary membership is used, which
 *   matches the existing application flow (`getPrimaryOrganizationId`, the
 *   org switcher default).
 *
 * This module intentionally has no `server-only` import so the same mapping
 * can be reused by auth callbacks, route guards, and tests.
 */

import type {
    Membership,
    MembershipStatus,
    OrganizationRole,
} from "./auth.types";

const ORGANIZATION_ROLES: readonly string[] = ["admin", "mentor", "student"];
const ACTIVE_MEMBERSHIP_STATUSES: readonly string[] = ["active"];

export interface ResolvedOrganizationRole {
    role: OrganizationRole;
    membership: Membership;
}

export function normalizeOrganizationRole(
    value: unknown,
): OrganizationRole | null {
    if (typeof value !== "string") {
        return null;
    }

    const role = value.trim().toLowerCase();
    return (ORGANIZATION_ROLES as readonly string[]).includes(role)
        ? (role as OrganizationRole)
        : null;
}

export function isOrganizationRole(value: unknown): value is OrganizationRole {
    return normalizeOrganizationRole(value) !== null;
}

/**
 * Whether a membership is in a state that grants access. Memberships without
 * a status (older payloads) are treated as eligible; every explicit non-`active`
 * status (`invited`, `suspended`, `deactivated`, …) is rejected.
 */
export function isEligibleMembership(membership: Membership): boolean {
    if (!normalizeOrganizationRole(membership.role)) {
        return false;
    }

    if (membership.status === undefined || membership.status === null) {
        return true;
    }

    return (ACTIVE_MEMBERSHIP_STATUSES as readonly string[]).includes(
        String(membership.status).trim().toLowerCase() as MembershipStatus,
    );
}

/**
 * Resolves the membership that represents the user's current organization
 * context, or `null` when the user has no eligible membership.
 */
export function resolveActiveMembership(
    memberships: readonly Membership[] | null | undefined,
    selectedOrganizationId?: string | null,
): Membership | null {
    if (!Array.isArray(memberships) || memberships.length === 0) {
        return null;
    }

    const eligible = memberships.filter(isEligibleMembership);
    if (eligible.length === 0) {
        return null;
    }

    if (selectedOrganizationId) {
        const selected = eligible.find(
            (membership) => membership.organizationId === selectedOrganizationId,
        );
        if (selected) {
            return selected;
        }
    }

    // Primary membership — mirrors the existing application flow.
    return eligible[0];
}

/**
 * Resolves the user's organization role for redirects and route guards.
 * Returns `null` when the account has no eligible membership (e.g. a
 * platform admin without an organization membership).
 */
export function resolveOrganizationRole(
    memberships: readonly Membership[] | null | undefined,
    selectedOrganizationId?: string | null,
): ResolvedOrganizationRole | null {
    const membership = resolveActiveMembership(
        memberships,
        selectedOrganizationId,
    );
    if (!membership) {
        return null;
    }

    const role = normalizeOrganizationRole(membership.role);
    if (!role) {
        return null;
    }

    return { role, membership };
}

/** Root dashboard path for a role (`admin` → `/admin`). */
export function dashboardPathForRole(role: OrganizationRole): string {
    return `/${role}`;
}
