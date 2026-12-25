import "server-only";

import { fetchAuth } from "@/lib/auth/api-client";
import type {
    AttendanceRow,
    AttendanceStat,
    AttendanceFilterOption,
} from "../types";
import type {
    MyAttendanceData,
    MyAttendanceDayStatus,
    MyAttendanceRole,
} from "@/features/dashboard/my-attendance/types";

const API_BASE = process.env.API?.replace(/\/$/, "") || "";

function orgEndpoint(organizationId: string, path: string): string {
    return `/orgs/${encodeURIComponent(organizationId)}${path}`;
}

/** Get the active organization ID from the backend session. */
async function getActiveOrganizationId(): Promise<string> {
    try {
        const { response } = await fetchAuth("/me", {
            method: "GET",
            cache: "no-store",
        });
        if (response.status === 200) {
            const data = await response.json().catch(() => null);
            if (data && typeof data === "object" && "data" in data && data.data) {
                const user = data.data;
                if (typeof user.organizationId === "string" && user.organizationId) {
                    return user.organizationId;
                }
                if (user.memberships && user.memberships.length > 0) {
                    return user.memberships[0].organizationId;
                }
            }
        }
        throw new Error("Unable to determine organization from session");
    } catch {
        // Fallback: try to read from session storage or use a default
        // In production, the organization should be available from the session
        throw new Error("Organization context not available");
    }
}

/**
 * API 1: Attendance records for a date range
 * GET /orgs/{organization}/attendance
 */
export async function getAttendanceRecords(
    organizationId: string,
    params: {
        from?: string;
        to?: string;
        status?: string;
        role?: string;
    } = {},
) {
    const queryParams = new URLSearchParams();

    if (params.from) queryParams.append("from", params.from);
    if (params.to) queryParams.append("to", params.to);
    if (params.status) queryParams.append("status", params.status);
    if (params.role) queryParams.append("role", params.role);

    const endpoint = orgEndpoint(organizationId, `/attendance?${queryParams.toString()}`);

    const { response } = await fetchAuth(endpoint, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(
            `Failed to fetch attendance records: ${response.status} ${text}`,
        );
    }

    return (await response.json()) as Promise<{
        data: AttendanceRow[];
        meta?: {
            currentPage: number;
            lastPage: number;
            perPage: number;
            total: number;
            from: number;
            to: number;
        };
    }>;
}

/**
 * API 2: Attendance dashboard statistics
 * GET /orgs/{organization}/attendance/dashboard
 */
export async function getAttendanceDashboard(
    organizationId: string,
    params: {
        from?: string;
        to?: string;
    } = {},
) {
    const queryParams = new URLSearchParams();

    if (params.from) queryParams.append("from", params.from);
    if (params.to) queryParams.append("to", params.to);

    const endpoint = orgEndpoint(organizationId, `/attendance/dashboard?${queryParams.toString()}`);

    const { response } = await fetchAuth(endpoint, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(
            `Failed to fetch attendance dashboard: ${response.status} ${text}`,
        );
    }

    return (await response.json()) as Promise<{
        from: string;
        to: string;
        totals: {
            on_time: number;
            late: number;
            absent: number;
            partial: number;
            excused: number;
            present: number;
        };
        teams: Record<string, {
            name: string;
            on_time: number;
            late: number;
            absent: number;
        }>;
        days: Record<string, {
            date: string;
            on_time: number;
            late: number;
            absent: number;
        }>;
    }>;
}

/**
 * API 3: Attendance summary
 * GET /orgs/{organization}/attendance/summary
 */
export async function getAttendanceSummary(
    organizationId: string,
    params: {
        period?: "day" | "week" | "month";
    } = {},
) {
    const queryParams = new URLSearchParams();

    if (params.period) queryParams.append("period", params.period);

    const endpoint = orgEndpoint(organizationId, `/attendance/summary?${queryParams.toString()}`);

    const { response } = await fetchAuth(endpoint, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(
            `Failed to fetch attendance summary: ${response.status} ${text}`,
        );
    }

    return (await response.json()) as Promise<{
        period: string;
        totals: Record<string, { count: number; percentage: number }>;
        trend: {
            labels: string[];
            datasets: {
                label: string;
                data: number[];
                backgroundColor: string[];
                borderColor: string[];
            }[];
        };
    }>;
}

/**
 * API 4: Attendance CSV export
 * GET /orgs/{organization}/attendance/export
 */
export async function exportAttendanceCsv(
    organizationId: string,
    params: {
        from?: string;
        to?: string;
    } = {},
) {
    const queryParams = new URLSearchParams();

    if (params.from) queryParams.append("from", params.from);
    if (params.to) queryParams.append("to", params.to);

    const endpoint = orgEndpoint(organizationId, `/attendance/export?${queryParams.toString()}`);

    const { response } = await fetchAuth(endpoint, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(
            `Failed to export attendance CSV: ${response.status} ${text}`,
        );
    }

    // Return the raw response for CSV download
    const contentType = response.headers.get("content-type") || "text/csv";
    const filename = response.headers.get("content-disposition") ||
        `attendance-${params.from || "unknown"}-to-${params.to || "unknown"}.csv`;

    return {
        response,
        contentType,
        filename,
    } as {
        response: Response;
        contentType: string;
        filename: string;
    };
}

/**
 * API 5: Attendance session details
 * GET /orgs/{organization}/attendance/{attendanceSession}
 */
export async function getAttendanceSessionDetails(
    organizationId: string,
    attendanceSessionId: string,
) {
    const endpoint = orgEndpoint(organizationId, `/attendance/${encodeURIComponent(attendanceSessionId)}`);

    const { response } = await fetchAuth(endpoint, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(
            `Failed to fetch attendance session details: ${response.status} ${text}`,
        );
    }

    return (await response.json()) as Promise<{
        id: string;
        scheduled_session: {
            id: string;
            schedule_id: string;
            membership: {
                id: string;
                role: string;
                user: {
                    id: string;
                    name: string;
                    email: string | null;
                };
                organization: {
                    id: string;
                    name: string;
                };
            };
            room: {
                id: string;
                name: string;
                privacy: string;
            } | null;
            local_date: string;
            starts_at: string;
            ends_at: string;
            state: string;
            timezone: string;
            exception_id: string | null;
            policy: {
                min_attendance_minutes: number;
                break_minutes: number;
                grace_minutes: number;
            } | null;
            recordings: Array<{
                id: string;
                status: string;
                started_at: string | null;
                ended_at: string | null;
                drive_file_id: string | null;
                drive_url: string | null;
            }>;
        };
        status: string;
        counted_late_seconds: number;
        calculated_status: string;
        calculated_counted_late_seconds: number;
        raw_late_seconds: number;
        first_join_at: string | null;
        last_leave_at: string | null;
        connected_seconds: number;
        disconnected_seconds: number;
        break_seconds: number;
        idle_seconds: number;
        audio_seconds: number;
        video_seconds: number;
        early_leave_seconds: number;
        disconnect_count: number;
        finalized_at: string | null;
        corrected: boolean;
        corrections: Array<{
            id: string;
            status: string;
            counted_late_seconds: number;
            reason: string;
            before: string;
            corrected_by: {
                id: string;
                name: string;
            };
            created_at: string;
        }>;
        events: Array<{
            id: string;
            type: string;
            title: string;
            description: string | null;
            started_at: string | null;
            ended_at: string | null;
        }>;
    }>;
}

/**
 * API 6: Manual attendance correction
 * POST /orgs/{organization}/attendance/{attendanceSession}/corrections
 */
export async function createAttendanceCorrection(
    organizationId: string,
    attendanceSessionId: string,
    input: {
        status: "on_time" | "late" | "absent" | "partial" | "excused";
        counted_late_minutes?: number | null;
        reason: string;
    },
) {
    const endpoint = orgEndpoint(organizationId, `/attendance/${encodeURIComponent(attendanceSessionId)}/corrections`);

    const { response } = await fetchAuth(endpoint, {
        method: "POST",
        cache: "no-store",
        body: JSON.stringify(input),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(
            `Failed to create attendance correction: ${response.status} ${text}`,
        );
    }

    return (await response.json()) as Promise<{
        id: string;
        status: string;
        counted_late_seconds: number;
        reason: string;
        corrected_by: {
            id: string;
            name: string;
        };
        created_at: string;
    }>;
}

/**
 * API 7: Retrieve correction/review requests
 * GET /orgs/{organization}/correction-requests
 */
export async function getCorrectionRequests(
    organizationId: string,
    params: {
        status?: "pending" | "applied" | "dismissed";
        attendance_session_id?: string;
    } = {},
) {
    const queryParams = new URLSearchParams();

    if (params.status) queryParams.append("status", params.status);
    if (params.attendance_session_id) {
        queryParams.append("attendance_session_id", params.attendance_session_id);
    }

    const endpoint = orgEndpoint(organizationId, `/correction-requests?${queryParams.toString()}`);

    const { response } = await fetchAuth(endpoint, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(
            `Failed to fetch correction requests: ${response.status} ${text}`,
        );
    }

    return (await response.json()) as Promise<{
        data: Array<{
            id: string;
            kind: string;
            status: string;
            reason: string;
            requested_by: {
                id: string;
                name: string;
            };
            attendance: {
                id: string;
                membership: {
                    id: string;
                    role: string;
                    user: {
                        id: string;
                        name: string;
                    };
                };
                schedule_name: string;
                local_date: string;
                starts_at: string;
                ends_at: string;
                timezone: string;
                status: string;
            };
            created_at: string;
            resolved_at: string | null;
        }>;
        meta?: {
            current_page: number;
            last_page: number;
            per_page: number;
            total: number;
        };
    }>;
}

/**
 * API 8: Create an attendance review request
 * POST /orgs/{organization}/correction-requests
 */
export async function createCorrectionRequest(
    organizationId: string,
    input: {
        attendance_session_id: string;
        reason: string;
    },
) {
    const endpoint = orgEndpoint(organizationId, `/correction-requests`);

    const { response } = await fetchAuth(endpoint, {
        method: "POST",
        cache: "no-store",
        body: JSON.stringify(input),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(
            `Failed to create correction request: ${response.status} ${text}`,
        );
    }

    return (await response.json()) as Promise<{
        id: string;
        kind: string;
        status: string;
        reason: string;
        requested_by: {
            id: string;
            name: string;
        };
        attendance: {
            id: string;
            membership: {
                id: string;
                role: string;
                user: {
                    id: string;
                    name: string;
                };
            };
            schedule_name: string;
            local_date: string;
            starts_at: string;
            ends_at: string;
            timezone: string;
            status: string;
        };
        created_at: string;
    }>;
}

/**
 * Helper: Get My Attendance data (replacing mock with real API)
 */
export async function getMyAttendanceDataReal(
    role: MyAttendanceRole,
    organizationId: string,
): Promise<MyAttendanceData> {
    // Note: The real backend endpoint for my attendance would be
    // GET /orgs/{organization}/attendance/my
    // For now, we'll use the organization ID and role to fetch appropriate data
    try {
        const { response } = await fetchAuth("/orgs/{organization}/attendance/my", {
            method: "GET",
            cache: "no-store",
            // We'll handle the organization ID differently
        });
        // This is a placeholder - real implementation would use the proper endpoint
        throw new Error("My attendance API endpoint not yet implemented on backend");
    } catch {
        // Fallback: This function is primarily for type compatibility;
        // callers should transition to the dedicated hooks below
        throw new Error("My attendance data unavailable - using mock until backend endpoint is available");
    }
}