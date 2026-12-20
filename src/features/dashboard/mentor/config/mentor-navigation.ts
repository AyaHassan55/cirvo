import type { NavConfig } from "../../shared/config/types";

/**
 * Structure only — the Mentor role gets its own typed navigation config so the
 * shell can be reused as-is. Mentor pages/UI are built in a later phase.
 */
export const mentorNavigation: NavConfig = {
    role: "mentor",
    groups: [
        {
            id: "main",
            items: [
                {
                    id: "overview",
                    labelKey: "nav.overview",
                    href: "/mentor",
                    icon: "LayoutDashboard",
                },
                {
                    id: "students",
                    labelKey: "nav.student",
                    href: "/mentor/students",
                    icon: "Users",
                },
            ],
        },
    ],
};
