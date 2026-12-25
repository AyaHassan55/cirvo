export type ActivityBadge = {
    label: string;
    variant?: "success" | "danger" | "info" | "warning";
};

export type ActivityItem = {
    id: string;
    title: string;
    time: string;
    description?: string;
    badges?: ActivityBadge[];
};

export interface AuditLogFilters {
    action?: string;
    targetType?: string;
    targetId?: string;
    actorUserId?: string;
    from?: string;
    to?: string;
}

export interface AuditLogEntry {
    id: string | null;
    action: string | null;
    targetType: string | null;
    targetId: string | null;
    actorUserId: string | null;
    createdAt: string | null;
    /**
     * Untouched record returned by the backend. The response contract is
     * ambiguous, so the details dialog renders only the keys actually returned.
     */
    raw: Record<string, unknown> | string;
}

export interface AuditLogListResult {
    items: AuditLogEntry[];
}

export type AuditLogFeedbackKey =
    | "loadFailed"
    | "validation"
    | "unauthorized"
    | "forbidden"
    | "rateLimited"
    | "networkError"
    | "noOrganization"
    | "retry"
    | "retrying";
