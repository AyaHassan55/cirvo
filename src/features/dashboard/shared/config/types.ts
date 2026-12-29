/**
 * Roles the dashboard shell can be configured for. Each role gets its own
 * navigation config + route layout — never a single layout with role checks.
 */
export type DashboardRole = "admin" | "mentor" | "student" | "platformAdmin";

export type DashboardNavIcon =
    | "Building"
    | "CalendarDays"
    | "Clock"
    | "ChartColumn"
    | "CreditCard"
    | "DoorOpen"
    | "GraduationCap"
    | "LayoutDashboard"
    | "Link"
    | "ListChecks"
    | "MessageSquare"
    |'Home'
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

/** Translation namespaces a navigation config may resolve its labels from. */
export type DashboardNavNamespace =
    | "dashboard"
    | "dashboardMentor"
    | "dashboardStudent"
    | "dashboardPlatformAdmin";

/** Complete navigation configuration for one role. */
export interface NavConfig {
    role: DashboardRole;
    /** Namespace for nav labels — defaults to the admin `dashboard` namespace. */
    labelNs?: DashboardNavNamespace;
    groups: NavGroup[];
}

/** An organization the signed-in user belongs to (mock until the API exists). */
export interface OrganizationSummary {
    id: string;
    name: string;
    initials: string;
    /** Already-translated role line, e.g. "Admin · Asia/Riyadh"'s role part. */
    roleLabel: string;
    timezone: string;
}

/** Mock seed — each role layout resolves `roleKey` into `roleLabel`. */
export type OrganizationSummarySeed = Omit<OrganizationSummary, "roleLabel"> & {
    roleKey: string;
};

export interface DashboardUser {
    name: string;
    initials: string;
    /** Already-translated role line shown in the sidebar profile + header menu. */
    roleLabel: string;
    /** Optional header-avatar colors (the Figma frames give each user their own). */
    avatarClassName?: string;
    avatarTextClassName?: string;
    /** Resolved absolute/usable avatar image URL (from backend). */
    avatarUrl?: string | null;
}

/** Mock seed — each role layout resolves `roleKey` into `roleLabel`. */
export type DashboardUserSeed = Omit<DashboardUser, "roleLabel"> & {
    roleKey: string;
};

/** Session/status chip rendered between the header title and the actions. */
export interface HeaderChip {
    text: string;
    tone: "primary" | "warning";
}

/** Primary header action ("Enter office") — href/label come from the role layout. */
export interface HeaderPrimaryAction {
    label: string;
    href: string;
    className?: string;
}

export interface DashboardHeader {
    title: string;
    subtitle: string;
    /** Full class overrides (defaults keep the existing Admin typography). */
    titleClassName?: string;
    subtitleClassName?: string;
    chip?: HeaderChip;
    primaryAction?: HeaderPrimaryAction;
    /** The Admin header shows the search box; Mentor/Student Figma does not. */
    showSearch?: boolean;
}
