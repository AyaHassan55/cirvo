import type {
    DashboardUserSeed,
    OrganizationSummarySeed,
} from "../config/types";

/**
 * Mock shell data — stands in for the future session/profile endpoints:
 *   GET /api/me            -> shellUser
 *   GET /api/organizations -> shellOrgs
 * Role labels (`roleKey`) are resolved into translated `roleLabel`s by each
 * role's route layout.
 */

export const shellOrgs: OrganizationSummarySeed[] = [
    {
        id: "mentorship-hq",
        name: "Mentorship HQ",
        initials: "M",
        roleKey: "org.role",
        timezone: "Asia/Riyadh",
    },
    {
        id: "cirvo-labs",
        name: "Cirvo Labs",
        initials: "C",
        roleKey: "org.role",
        timezone: "Asia/Riyadh",
    },
];

export const shellUser: DashboardUserSeed = {
    name: "Sara Al-Amri",
    initials: "SA",
    roleKey: "profile.role",
};

/** Date shown in the header subtitle (mock "today" from the Figma frame). */
export const headerSubtitleDate = new Date("2026-11-24T00:00:00");
