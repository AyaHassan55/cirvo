import type { NavConfig } from "@/features/dashboard/shared/config/types";

/**
 * Navigation for the Platform Admin dashboard.
 * Labels resolve from the `dashboardPlatformAdmin` namespace via `labelNs`.
 *
 * Platform Admin can manage:
 * - Platform Overview (platform-wide stats)
 * - Organizations (list, approve, reject, create)
 * - Plans (list, create, update)
 * - Site Settings (website pages and languages)
 * - Platform Inbox (contact messages)
 * - Support Access (grants)
 */
export const platformAdminNavigation: NavConfig = {
    role: "platformAdmin",
    labelNs: "dashboardPlatformAdmin",
    groups: [
        {
            id: "main",
            labelKey: "nav.main",
            items: [
                {
                    id: "overview",
                    labelKey: "nav.overview",
                    href: "/platform-admin",
                    icon: "LayoutDashboard",
                    end: true,
                },
                {
                    id: "organizations",
                    labelKey: "nav.organizations",
                    href: "/platform-admin/organizations",
                    icon: "Users",
                },
                {
                    id: "plans",
                    labelKey: "nav.plans",
                    href: "/platform-admin/plans",
                    icon: "CreditCard",
                },
            ],
        },
        {
            id: "workspace",
            labelKey: "nav.workspace",
            items: [
                {
                    id: "settings",
                    labelKey: "nav.settings",
                    href: "/platform-admin/settings",
                    icon: "Settings2",
                },
                {
                    id: "inbox",
                    labelKey: "nav.inbox",
                    href: "/platform-admin/inbox",
                    icon: "MessageSquare",
                },
                {
                    id: "support-access",
                    labelKey: "nav.supportAccess",
                    href: "/platform-admin/support-access",
                    icon: "Link",
                },
            ],
        },
    ],
};
