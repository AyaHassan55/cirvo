import type { ReactNode } from "react";

import type {
    DashboardHeader,
    DashboardUser,
    NavConfig,
    OrganizationSummary,
} from "../config/types";
import { Header } from "./header";
import { MobileNavProvider } from "./mobile-nav-provider";
import { MobileSidebar } from "./mobile-sidebar";
import { Sidebar, SidebarContent } from "./sidebar";

interface DashboardShellProps {
    navConfig: NavConfig;
    orgs: OrganizationSummary[];
    user: DashboardUser;
    header: DashboardHeader;
    children: ReactNode;
}

/**
 * Shared dashboard chrome for every role: sidebar + sticky header + main area +
 * mobile drawer. Role-specific behaviour lives in the passed `navConfig` and
 * the role's own route layout — never in conditionals here.
 */
export function DashboardShell({
    navConfig,
    orgs,
    user,
    header,
    children,
}: DashboardShellProps) {
    return (
        <MobileNavProvider>
            <div className="flex min-h-screen bg-gray-50 text-foreground ">
                <Sidebar navConfig={navConfig} orgs={orgs} user={user} />

                <div className="flex min-w-0 flex-1 flex-col">
                    <Header
                        header={header}
                        user={user}
                        role={navConfig.role}
                    />
                    <main className="flex flex-1 flex-col gap-6 px-4 pb-8 pt-8 sm:px-5 lg:px-6">
                        {children}
                    </main>
                </div>

                <MobileSidebar>
                    <SidebarContent navConfig={navConfig} orgs={orgs} user={user} />
                </MobileSidebar>
            </div>
        </MobileNavProvider>
    );
}
