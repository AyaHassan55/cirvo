"use client";

import {
    Building,
    CalendarDays,
    ChartColumn,
    Clock,
    CreditCard,
    DoorOpen,
    GraduationCap,
    LayoutDashboard,
    Link as LinkIcon,
    ListChecks,
    MessageSquare,
    Home,
    ScrollText,
    Settings2,
    Users,
    Video,
    type LucideIcon,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import type { DashboardNavIcon, DashboardNavNamespace, NavItem } from "../config/types";

const navIcons = {
    Building,
    CalendarDays,
    ChartColumn,
    Clock,
    CreditCard,
    DoorOpen,
    GraduationCap,
    LayoutDashboard,
    Link: LinkIcon,
    ListChecks,
    MessageSquare,Home,
    ScrollText,
    Settings2,
    Users,
    Video,
} satisfies Record<DashboardNavIcon, LucideIcon>;

interface NavLinkProps {
    item: NavItem;
    /** Namespace the label resolves from (defaults to the admin namespace). */
    labelNs?: DashboardNavNamespace;
}

export function NavLink({ item, labelNs }: NavLinkProps) {
    const t = useTranslations(labelNs ?? "dashboard");
    const pathname = usePathname();
    const Icon = navIcons[item.icon];

    const isActive = item.end
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`);

    return (
        <Link
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={[
                "relative flex h-10.5 items-center gap-3 rounded-[10px] px-3 text-base text-gray-400 transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                isActive
                    ? "bg-primary-100 font-medium text-primary-500"
                    : "font-medium text-dashboard-text-blue hover:bg-gray-50",
            ].join(" ")}
        >
            {isActive && (
                <span
                    aria-hidden
                    className="absolute inset-s-0 top-1/2 h-5 w-0.75 -translate-y-1/2 rounded-full bg-primary-500"
                />
            )}
            <Icon
                aria-hidden
                strokeWidth={1.75}
                className={[
                    "h-5 w-5 shrink-0",
                    isActive ? "text-primary-500" : "text-gray-400",
                ].join(" ")}
            />
            <span className="min-w-0 flex-1 truncate">{t(item.labelKey)}</span>
            {item.badge !== undefined && (
                <span className="shrink-0 rounded-full bg-dashboard-badge-warning-bg px-1.75 py-0.5 text-12 font-bold leading-3.75 text-dashboard-badge-warning-text">
                    {item.badge}
                </span>
            )}
        </Link>
    );
}
