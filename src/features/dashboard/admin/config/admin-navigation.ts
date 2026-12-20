import type { NavConfig } from "../../shared/config/types";

/** Full navigation for the Admin role (Figma: sidebar of "Admin (overview)"). */
export const adminNavigation: NavConfig = {
    role: "admin",
    groups: [
        {
            id: "main",
            items: [
                {
                    id: "overview",
                    labelKey: "nav.overview",
                    href: "/dashboard",
                    icon: "LayoutDashboard",
                    end:true
                },
                {
                    id: "office",
                    labelKey: "nav.office",
                    href: "/dashboard/office",
                    icon: "Building",
                },
                {
                    id: "message",
                    labelKey: "nav.message",
                    href: "/dashboard/messages",
                    icon: "MessageSquare",
                    badge: 3,
                },
            ],
        },
        {
            id: "attendance",
            labelKey: "nav.groups.attendance",
            items: [
                {
                    id: "todays-attendance",
                    labelKey: "nav.attendance",
                    href: "/dashboard/attendance",
                    icon: "ListChecks",
                    badge: 4,
                },
                {
                    id: "schedules",
                    labelKey: "nav.schedules",
                    href: "/dashboard/schedules",
                    icon: "CalendarDays",
                },
                {
                    id: "reports",
                    labelKey: "nav.reports",
                    href: "/dashboard/reports",
                    icon: "ChartColumn",
                },
            ],
        },
        {
            id: "workspace",
            labelKey: "nav.groups.workspace",
            items: [
                {
                    id: "members",
                    labelKey: "nav.members",
                    href: "/dashboard/members",
                    icon: "Users",
                },
                {
                    id: "students",
                    labelKey: "nav.student",
                    href: "/dashboard/students",
                    icon: "GraduationCap",
                },
                {
                    id: "rooms",
                    labelKey: "nav.rooms",
                    href: "/dashboard/rooms",
                    icon: "DoorOpen",
                },
                {
                    id: "recording",
                    labelKey: "nav.recording",
                    href: "/dashboard/recording",
                    icon: "Video",
                },
                {
                    id: "access-links",
                    labelKey: "nav.accessLinks",
                    href: "/dashboard/access-links",
                    icon: "Link",
                },
            ],
        },
        {
            id: "organization",
            labelKey: "nav.groups.organization",
            items: [
                {
                    id: "audit-log",
                    labelKey: "nav.auditLog",
                    href: "/dashboard/audit-log",
                    icon: "ScrollText",
                },
                {
                    id: "billing",
                    labelKey: "nav.billing",
                    href: "/dashboard/plan-billing",
                    icon: "CreditCard",
                },
                {
                    id: "preferences",
                    labelKey: "nav.preferences",
                    href: "/dashboard/preferences",
                    icon: "Settings2",
                },
            ],
        },
    ],
};
