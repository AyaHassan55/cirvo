import type { MembersQueryParams } from "../types";
import { normalizeMembersQueryParams } from "../utils/members";

/**
 * Centralized TanStack Query keys for the members feature.
 * Filters, search, team, and page are all part of the key so every change
 * maps to its own cached server-side query.
 */
export const membersKeys = {
    all: ["members"] as const,
    lists: () => [...membersKeys.all, "list"] as const,
    list: (params: MembersQueryParams) =>
        [...membersKeys.lists(), normalizeMembersQueryParams(params)] as const,
    teams: () => [...membersKeys.all, "teams"] as const,
    create: () => [...membersKeys.all, "create"] as const,
    details: () => [...membersKeys.all, "detail"] as const,
    detail: (membershipId: string) =>
        [...membersKeys.details(), membershipId] as const,
    update: (membershipId: string) =>
        [...membersKeys.all, "update", membershipId] as const,
    revoke: (membershipId: string) =>
        [...membersKeys.all, "revoke", membershipId] as const,
    mentorship: () => [...membersKeys.all, "mentorship"] as const,
} as const;
