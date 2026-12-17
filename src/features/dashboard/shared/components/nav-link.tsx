"use client";

import {
    Building,
    CalendarDays,
    ChartColumn,
    CreditCard,
    DoorOpen,
    GraduationCap,
    LayoutDashboard,
    Link as LinkIcon,
    ListChecks,
    MessageSquare,
    ScrollText,
    Settings2,
    Users,
    Video,
    type LucideIcon,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import type { DashboardNavIcon, NavItem } from "../config/types";

const navIcons = {
    Building,
    CalendarDays,
    ChartColumn,
    CreditCard,
    DoorOpen,
    GraduationCap,
    LayoutDashboard,
    Link: LinkIcon,
    ListChecks,
    MessageSquare,
    ScrollText,
    Settings2,
    Users,
    Video,
} satisfies Record<DashboardNavIcon, LucideIcon>;

interface NavLinkProps {
    item: NavItem;
}

export function NavLink({ item }: NavLinkProps) {
    const t = useTranslations("dashboard");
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
                "relative flex h-[42px] items-center gap-3 rounded-[10px] px-3 text-15 transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                isActive
                    ? "bg-primary-100 font-bold text-primary-500"
                    : "font-medium text-dashboard-text-blue hover:bg-gray-50",
            ].join(" ")}
        >
            {isActive && (
                <span
                    aria-hidden
                    className="absolute start-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-primary-500"
                />
            )}
            <Icon
                aria-hidden
                strokeWidth={1.75}
                className={[
                    "h-5 w-5 shrink-0",
                    isActive ? "text-primary-500" : "text-dashboard-icon-dark",
                ].join(" ")}
            />
            <span className="min-w-0 flex-1 truncate">{t(item.labelKey)}</span>
            {item.badge !== undefined && (
                <span className="shrink-0 rounded-full bg-dashboard-badge-warning-bg px-[7px] py-0.5 text-12 font-bold leading-[15px] text-dashboard-badge-warning-text">
                    {item.badge}
                </span>
            )}
        </Link>
    );
}
