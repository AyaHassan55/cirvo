/**
 * Roles the dashboard shell can be configured for. Each role gets its own
 * navigation config + route layout — never a single layout with role checks.
 */
export type DashboardRole = "admin" | "mentor" | "student";

export type DashboardNavIcon =
    | "Building"
    | "CalendarDays"
    | "ChartColumn"
    | "CreditCard"
    | "DoorOpen"
    | "GraduationCap"
    | "LayoutDashboard"
    | "Link"
    | "ListChecks"
    | "MessageSquare"
    | "ScrollText"
    | "Settings2"
    | "Users"
    | "Video";

export interface NavItem {
    id: string;
    labelKey: string;
    href: string;
    icon: DashboardNavIcon;
    badge?: number;
    end?: boolean;
}

export interface NavGroup {
    id: string;
    labelKey?: string;
    items: NavItem[];
}

/** Complete navigation configuration for one role. */
export interface NavConfig {
    role: DashboardRole;
    groups: NavGroup[];
}

/** An organization the signed-in user belongs to (mock until the API exists). */
export interface OrganizationSummary {
    id: string;
    name: string;
    initials: string;
    roleKey: string;
    timezone: string;
}


export interface DashboardUser {
    name: string;
    initials: string; 
    roleKey: string;
}


export interface DashboardHeader {
    title: string;
    subtitle: string;
}
