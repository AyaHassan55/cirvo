import type { NavConfig } from "../../shared/config/types";

/**
 * Structure only — the Student role gets its own typed navigation config so the
 */
export const studentNavigation: NavConfig = {
    role: "student",
    groups: [
        {
            id: "main",
            items: [
                {
                    id: "overview",
                    labelKey: "nav.overview",
                    href: "/student",
                    icon: "LayoutDashboard",
                },
                {
                    id: "schedules",
                    labelKey: "nav.schedules",
                    href: "/student/schedules",
                    icon: "CalendarDays",
                },
            ],
        },
    ],
};
