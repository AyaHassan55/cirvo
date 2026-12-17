import Image from "next/image";
import { LogOut } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

import logo from "@/assets/images/web-logo.svg";
import type { DashboardUser, NavConfig, OrganizationSummary } from "../config/types";
import { Navigation } from "./navigation";
import { OrgSwitcher } from "./org-switcher";

interface SidebarContentProps {
    navConfig: NavConfig;
    orgs: OrganizationSummary[];
    user: DashboardUser;
}

/**
 * The full sidebar content (logo → org → nav → role card → profile).
 * Server component shared by the desktop sidebar and the mobile drawer, so the
 * markup/logic exists exactly once.
 */
export async function SidebarContent({ navConfig, orgs, user }: SidebarContentProps) {
    const t = await getTranslations("dashboard");

    return (
        <>
            <div className="flex flex-col gap-[52px]">
                <div className="flex flex-col gap-3">
                    <Image
                        src={logo}
                        alt="Cirvo"
                        width={130}
                        height={49}
                        className="h-[49px] w-[130px] self-start object-contain object-start"
                    />
                    <OrgSwitcher orgs={orgs} />
                    <Navigation navConfig={navConfig} />
                </div>

                {/* Google Drive / recordings status card */}
                <div className="flex flex-col gap-2 rounded-[14px] border border-gray-200 bg-gray-50 p-3.5">
                    <div className="flex items-center gap-2">
                        <span
                            aria-hidden
                            className="h-2 w-2 shrink-0 rounded-full bg-success-500"
                        />
                        <p className="text-13 font-bold leading-5 text-gray-950">
                            {t("roleCard.title")}
                        </p>
                    </div>
                    <p className="text-12 leading-4 text-gray-400">
                        {t("roleCard.body")}
                    </p>
                </div>
            </div>

            {/* Signed-in profile */}
            <div className="flex items-center gap-2.5 px-2">
                <span
                    aria-hidden
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-100 text-13 font-bold text-primary-500"
                >
                    {user.initials}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-14 font-bold leading-5 text-gray-950">
                        {user.name}
                    </span>
                    <span className="truncate text-12 leading-4 text-gray-400">
                        {t(user.roleKey)}
                    </span>
                </span>
                <Link
                    href="/login"
                    aria-label={t("profile.signOut")}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-gray-300 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                >
                    <LogOut aria-hidden className="h-6 w-6" />
                </Link>
            </div>
        </>
    );
}

interface SidebarProps extends SidebarContentProps {}

/** Desktop sidebar (≥ lg). Hidden below lg — the mobile drawer takes over. */
export async function Sidebar(props: SidebarProps) {
    return (
        <aside className="hidden w-[264px] shrink-0 flex-col gap-[18px] border-e border-dashboard-border bg-sidebar px-4 py-6 font-pjs lg:flex">
            <SidebarContent {...props} />
        </aside>
    );
}
