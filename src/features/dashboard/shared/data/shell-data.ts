import type { DashboardUser, OrganizationSummary } from "../config/types";

/**
 * Mock shell data — stands in for the future session/profile endpoints:
 *   GET /api/me            -> shellUser
 *   GET /api/organizations -> shellOrgs
 */

export const shellOrgs: OrganizationSummary[] = [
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

export const shellUser: DashboardUser = {
    name: "Sara Al-Amri",
    initials: "SA",
    roleKey: "profile.role",
};

/** Date shown in the header subtitle (mock "today" from the Figma frame). */
export const headerSubtitleDate = new Date("2026-11-24T00:00:00");
