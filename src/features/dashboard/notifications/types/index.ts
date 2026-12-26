export interface DashboardNotification {
    id: string;
    type: string;
    data: Record<string, unknown>;
    readAt: string | null;
    createdAt: string | null;
    subjectId: string | null;
}

export interface NotificationsResult {
    items: DashboardNotification[];
    unreadCount: number;
}

export interface MarkNotificationsReadPayload {
    /** Omit or leave empty to mark every notification as read. */
    ids?: string[];
}

export type NotificationsFeedbackKey =
    | "loadFailed"
    | "markReadFailed"
    | "validation"
    | "unauthorized"
    | "forbidden"
    | "rateLimited"
    | "networkError"
    | "noOrganization"
    | "notFound"
    | "retry"
    | "retrying";
