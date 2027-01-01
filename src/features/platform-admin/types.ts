/**
 * Platform Admin Dashboard types.
 * Reuses existing dashboard types where possible, adds platform-specific ones.
 */

/** Organization status filter values */
export type OrganizationStatus = "active" | "suspended" | "pending" | "rejected";

/** Platform plan content item (localized) */
export interface PlatformPlanContent {
    locale: string;
    features: string[];
}

/** Platform plan item */
export interface PlatformPlan {
    id: string;
    key: string;
    price: number;
    active: boolean;
    sort?: number;
    seats?: number | null;
    workspaces?: number | null;
    rooms?: number | null;
    storage_gb?: number | null;
    guest_minutes?: number | null;
    features?: string[];
    content?: PlatformPlanContent[];
}

/** Organization resource from platform API */
export interface PlatformOrganization {
    id: string;
    name: string;
    slug: string;
    timezone: string;
    status: OrganizationStatus;
    min_attendance_percent?: number;
    student_count?: string | number;
    rejection_reason?: string | null;
    ai_transcripts_available?: boolean;
    created_at: string;
    admin?: {
        name: string;
        email: string;
        phone: string;
    };
}

/** Platform overview statistics */
export interface PlatformOverviewStats {
    totalOrganizations: number;
    activeOrganizations: number;
    suspendedOrganizations: number;
    pendingOrganizations: number;
    rejectedOrganizations: number;
    totalUsers: number;
    activeUsers: number;
    platformAdmins: number;
    totalRevenue: number;
    monthlyRevenue: number;
    totalInvoices: number;
    paidInvoices: number;
    openInvoices: number;
    totalWorkspaces: number;
    totalRooms: number;
    totalStorageUsed: number;
    weeklySignups: number;
    unhandledMessages: number;
}

/** Contact message from platform inbox */
export interface PlatformInboxMessage {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    organization?: string | null;
    team_size?: string | null;
    message?: string | null;
    locale?: string | null;
    created_at: string;
    handled: boolean;
}

/** Inbox list filters */
export interface PlatformInboxFilters {
    status: "open" | "handled";
    page: number;
    perPage: number;
}

/** Website page/language summary returned by GET /platform/site */
export interface PlatformSitePageSummary {
    page: string;
    locale: string;
    last_edited_at: string | null;
}

/** One website page in one language */
export interface PlatformSitePageDetail {
    page: string;
    locale: string;
    content: string[];
}

/** Pagination meta from platform API */
export interface PlatformPaginationMeta {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
    from: number | null;
    to: number | null;
}

/** Paginated list response */
export interface PlatformPaginated<T> {
    data: T[];
    meta: PlatformPaginationMeta;
}

/** POST /platform/organizations input */
export interface CreatePlatformOrganizationInput {
    name: string;
    slug: string;
    timezone: string;
    admin: {
        name: string;
        email: string;
        phone: string;
        password: string;
    };
}

/** POST /platform/plans input */
export interface CreatePlatformPlanInput {
    key: string;
    price: number;
    seats?: number | null;
    workspaces?: number | null;
    rooms?: number | null;
    storage_gb?: number | null;
    guest_minutes?: number | null;
    features?: string[];
    active?: boolean;
    sort?: number;
    content?: PlatformPlanContent[];
}

/** PATCH /platform/plans/{plan} input */
export interface UpdatePlatformPlanInput {
    price?: number | null;
    seats?: number | null;
    workspaces?: number | null;
    rooms?: number | null;
    storage_gb?: number | null;
    guest_minutes?: number | null;
    features?: string[];
    active?: boolean;
    sort?: number;
    content?: PlatformPlanContent[];
}

/** Support access grant (session user.supportAccess) */
export interface SupportAccessGrant {
    id: string;
    type: string;
    grantedAt: string;
}
