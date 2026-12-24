import type {
    DashboardUserSeed,
    OrganizationSummarySeed,
} from "../../shared/config/types";

/**
 * Student mock shell data (Figma 360-41116: Nour Khalil · Student).
 * `roleKey`s are resolved into translated `roleLabel`s by the student layout.
 */

export const studentShellUser: DashboardUserSeed = {
    name: "Nour Khalil",
    initials: "NK",
    roleKey: "org.role",
    avatarClassName: "bg-[#F0F1F5]",
    avatarTextClassName: "text-[#2952C6]",
};

export const studentShellOrgs: OrganizationSummarySeed[] = [
    {
        id: "1",
        name: "Mentorship HQ",
        initials: "MH",
        roleKey: "org.role",
        timezone: "Asia/Riyadh",
    },
];
