import { LogIn } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

import { NotificationsBell } from "@/features/dashboard/notifications/components/notifications-bell";

import type {
    DashboardHeader,
    DashboardRole,
    DashboardUser,
} from "../config/types";
import { MobileNavTrigger } from "./mobile-nav-trigger";
import { SearchBox } from "./search-box";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

interface HeaderProps {
    header: DashboardHeader;
    user: DashboardUser;
    role: DashboardRole;
}

/** Chip tone styles (Figma: primary = Mentor, warning = Student). */
const chipToneClass: Record<"primary" | "warning", string> = {
    primary: "bg-primary-100 text-primary-500",
    warning: "bg-warning-50 text-[#994708]",
};

const chipDotToneClass: Record<"primary" | "warning", string> = {
    primary: "bg-primary-500",
    warning: "bg-[#F59E0B]",
};

export async function Header({ header, user, role }: HeaderProps) {
    const titleClassName =
        header.titleClassName ??
        "truncate text-20 font-bold leading-6 text-gray-950";
    const subtitleClassName =
        header.subtitleClassName ??
        "truncate text-12 leading-4 text-gray-400";

    return (
        <header className="sticky top-0 z-30 flex h-18 items-center gap-3 border-b border-dashboard-border bg-white px-4 backdrop-blur-sm sm:px-5 lg:px-7">
            <MobileNavTrigger />

            <div className="flex min-w-0 flex-1 flex-col gap-1 ">
                <h1 className={titleClassName}>
                    {header.title}
                </h1>
                <p className={subtitleClassName}>
                    {header.subtitle}
                </p>
            </div>

            <div className="hidden shrink-0 items-center gap-3  lg:flex">
                {header.chip && (
                    <span
                        className={[
                            "flex h-8 w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 font-pjs text-13 font-bold leading-4",
                            chipToneClass[header.chip.tone],
                        ].join(" ")}
                    >
                        <span
                            aria-hidden
                            className={[
                                "h-2 w-2 shrink-0 rounded-full",
                                chipDotToneClass[header.chip.tone],
                            ].join(" ")}
                        />
                        {header.chip.text}
                    </span>
                )}

                {header.showSearch && <SearchBox />}

                {header.primaryAction && (
                    <Link
                        href={header.primaryAction.href}
                        className={[
                            "flex h-10 items-center gap-2 rounded-lg bg-[linear-gradient(90deg,#7E68FF_0%,#1AA5D3_49.52%,#2F8BFF_100%)] px-4 text-14 font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                            header.primaryAction.className,
                        ].join(" ")}
                    >
                        <LogIn aria-hidden className="h-6 w-6" strokeWidth={2} />
                        {header.primaryAction.label}
                    </Link>
                )}
            </div>

            <div className="flex shrink-0 items-center gap-3 ">
                <LanguageSwitcher />
                <ThemeToggle />
                {role === "platformAdmin" ? null : (
                    <NotificationsBell role={role} />
                )}
                <span
                    aria-hidden
                    className="hidden h-7 w-px bg-dashboard-border lg:block"
                />
                <UserMenu user={user} />
            </div>
        </header>
    );
}
