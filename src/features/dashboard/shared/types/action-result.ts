export type DashboardErrorCode =
    | "VALIDATION"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "RATE_LIMIT"
    | "NETWORK_ERROR"
    | "SERVER_ERROR"
    | "INVALID_RESPONSE"
    | "NO_ORGANIZATION"
    | "NOT_FOUND";

export interface DashboardActionError {
    code: DashboardErrorCode;
    message: string;
    errors?: Record<string, string[]>;
}

export type DashboardActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: DashboardActionError };

export interface DashboardOrganizationContext {
    organizationId: string;
    isAdmin: boolean;
}
