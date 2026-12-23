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
                    href: "/admin",
                    icon: "LayoutDashboard",
                    end:true
                },
                {
                    id: "office",
                    labelKey: "nav.office",
                    href: "/admin/office",
                    icon: "Building",
                },
                {
                    id: "message",
                    labelKey: "nav.message",
                    href: "/admin/messages",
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
                    href: "/admin/attendance",
                    icon: "ListChecks",
                    badge: 4,
                },
                {
                    id: "schedules",
                    labelKey: "nav.schedules",
                    href: "/admin/schedules",
                    icon: "CalendarDays",
                },
                {
                    id: "reports",
                    labelKey: "nav.reports",
                    href: "/admin/reports",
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
                    href: "/admin/members",
                    icon: "Users",
                },
                {
                    id: "students",
                    labelKey: "nav.student",
                    href: "/admin/students",
                    icon: "GraduationCap",
                },
                {
                    id: "rooms",
                    labelKey: "nav.rooms",
                    href: "/admin/rooms",
                    icon: "DoorOpen",
                },
                {
                    id: "recording",
                    labelKey: "nav.recording",
                    href: "/admin/recording",
                    icon: "Video",
                },
                {
                    id: "access-links",
                    labelKey: "nav.accessLinks",
                    href: "/admin/access-links",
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
                    href: "/admin/audit-log",
                    icon: "ScrollText",
                },
                {
                    id: "billing",
                    labelKey: "nav.billing",
                    href: "/admin/plan-billing",
                    icon: "CreditCard",
                },
                {
                    id: "preferences",
                    labelKey: "nav.preferences",
                    href: "/admin/preferences",
                    icon: "Settings2",
                },
            ],
        },
    ],
};
