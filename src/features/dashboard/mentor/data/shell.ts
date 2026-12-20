import type {
    DashboardUserSeed,
    OrganizationSummarySeed,
} from "../../shared/config/types";

/**
 * Mentor mock shell data (Figma 360-29242: Yusuf Adel · Mentor).
 * `roleKey`s are resolved into translated `roleLabel`s by the mentor layout.
 */

export const mentorShellUser: DashboardUserSeed = {
    name: "Yusuf Adel",
    initials: "YA",
    roleKey: "org.role",
    avatarClassName: "bg-[#E6F7FA]",
    avatarTextClassName: "text-[#0E7490]",
};

export const mentorShellOrgs: OrganizationSummarySeed[] = [
    {
        id: "1",
        name: "Cirvo Academy",
        initials: "CA",
        roleKey: "org.role",
        timezone: "Asia/Riyadh",
    },
];
