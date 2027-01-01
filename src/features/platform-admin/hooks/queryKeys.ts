/**
 * Centralized TanStack Query keys for the platform admin feature.
 * All keys are derived from the backend API endpoints.
 */
export const platformAdminKeys = {
    all: ["platform-admin"] as const,

    /** Platform overview stats */
    overview: () => [...platformAdminKeys.all, "overview"] as const,

    /** Organizations list - may include filter status and pagination */
    organizations: (filters?: { status?: string; page?: number; perPage?: number }) =>
        [...platformAdminKeys.all, "organizations", filters] as const,

    /** Plan list */
    plans: (filters?: { page?: number }) =>
        [...platformAdminKeys.all, "plans", filters] as const,

    /** Single plan detail */
    plan: (planId: string) => [...platformAdminKeys.all, "plan", planId] as const,

    /** Site pages */
    sitePages: () => [...platformAdminKeys.all, "sitePages"] as const,

    /** Single site page */
    sitePage: (page: string, locale: string) =>
        [...platformAdminKeys.all, "sitePage", page, locale] as const,

    /** Contact messages / inbox */
    inbox: (filters?: { status?: string; page?: number; perPage?: number }) =>
        [...platformAdminKeys.all, "inbox", filters] as const,

    /** Contact message detail */
    inboxMessage: (messageId: string) =>
        [...platformAdminKeys.all, "inboxMessage", messageId] as const,
} as const;
