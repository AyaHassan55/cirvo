import type { NavConfig } from "@/features/dashboard/shared/config/types";

/**
 * Mentor navigation (Figma 360-29242 sidebar). Labels resolve from the
 * `dashboardMentor` namespace via `labelNs`.
 */
export const mentorNavigation: NavConfig = {
    role: "mentor",
    labelNs: "dashboardMentor",
    groups: [
        {
            id: "main",
            items: [
                {
                    id: "overview",
                    href: "/mentor",
                    labelKey: "nav.overview",
                    icon: "LayoutDashboard",
                    end: true,
                },
                {
                    id: "office",
                    href: "/mentor/office",
                    labelKey: "nav.office",
                    icon: "Building",
                },
                {
                    id: "messages",
                    href: "/mentor/messages",
                    labelKey: "nav.messages",
                    icon: "MessageSquare",
                    badge: 2,
                },
            ],
        },
        {
            id: "work",
            labelKey: "nav.groupWork",
            items: [
                {
                    id: "sessions",
                    href: "/mentor/sessions",
                    labelKey: "nav.sessions",
                    icon: "CalendarDays",
                },
                {
                    id: "attendance",
                    href: "/mentor/attendance",
                    labelKey: "nav.attendance",
                    icon: "ListChecks",
                    badge: 2,
                },
                {
                    id: "recording",
                    href: "/mentor/recording",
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
                    id: "my-attendance",
                    href: "/mentor/my-attendance",
                    labelKey: "nav.myAttendance",
                    icon: "Clock",
                },
                {
                    id: "preferences",
                    href: "/mentor/preferences",
                    labelKey: "nav.preferences",
                    icon: "Settings2",
                },
            ],
        },
    ],
};
