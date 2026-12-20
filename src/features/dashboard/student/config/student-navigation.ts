import type { NavConfig } from "@/features/dashboard/shared/config/types";

/**
 * Student navigation (Figma 360-41116 sidebar). Labels resolve from the
 * `dashboardStudent` namespace via `labelNs`.
 */
export const studentNavigation: NavConfig = {
    role: "student",
    labelNs: "dashboardStudent",
    groups: [
        {
            id: "main",
            items: [
                {
                    id: "overview",
                    href: "/student",
                    labelKey: "nav.overview",
                    icon: "LayoutDashboard",
                    end: true,
                },
                {
                    id: "office",
                    href: "/student/office",
                    labelKey: "nav.office",
                    icon: "Building",
                },
                {
                    id: "messages",
                    href: "/student/messages",
                    labelKey: "nav.messages",
                    icon: "MessageSquare",
                    badge: 1,
                },
            ],
        },
        {
            id: "studies",
            labelKey: "nav.groupStudies",
            items: [
                {
                    id: "schedules",
                    href: "/student/schedules",
                    labelKey: "nav.schedules",
                    icon: "CalendarDays",
                },
                {
                    id: "attendance",
                    href: "/student/attendance",
                    labelKey: "nav.attendance",
                    icon: "ListChecks",
                },
                {
                    id: "recording",
                    href: "/student/recording",
                    labelKey: "nav.recording",
                    icon: "Video",
                },
            ],
        },
        {
            id: "account",
            labelKey: "nav.groupAccount",
            items: [
                {
                    id: "preferences",
                    href: "/student/preferences",
                    labelKey: "nav.preferences",
                    icon: "Settings2",
                },
            ],
        },
    ],
};
