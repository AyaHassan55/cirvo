"use server";

import {
    deleteOrganizationAttendanceHistory as deleteOrganizationAttendanceHistoryRequest,
    dismissOrganizationCorrectionRequest as dismissOrganizationCorrectionRequestRequest,
    getOrganizationAttendanceDashboard as getOrganizationAttendanceDashboardRequest,
    getOrganizationAttendanceExport as getOrganizationAttendanceExportRequest,
    getOrganizationAttendanceRecords as getOrganizationAttendanceRecordsRequest,
    getOrganizationCorrectionRequests as getOrganizationCorrectionRequestsRequest,
} from "@/lib/auth/api-client";

import {
    collectValidationErrors,
    forbiddenResult,
    getDashboardOrganizationContext,
    mapDashboardError,
    noOrganizationResult,
    validationResult,
} from "@/features/dashboard/shared/utils/action-result";
import type { DashboardActionResult } from "@/features/dashboard/shared/types/action-result";

import {
    attendanceRangeSchema,
    attendanceRecordFiltersSchema,
    correctionRequestFiltersSchema,
    dismissCorrectionRequestPayloadSchema,
} from "../schemas/attendance.schema";
import type {
    AttendanceCleanupSummary,
    AttendanceDashboardSummary,
    AttendanceRecordFilters,
    AttendanceRecordListResult,
    CorrectionRequestItem,
    CorrectionRequestListResult,
    DismissCorrectionRequestInput,
} from "../types";

export async function getAttendanceRecords(
    filters: AttendanceRecordFilters,
): Promise<DashboardActionResult<AttendanceRecordListResult>> {
    const parsed = attendanceRecordFiltersSchema.safeParse(filters);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the attendance filters.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can view attendance.");
        }
        const data = await getOrganizationAttendanceRecordsRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(error, "Unable to load attendance.", "attendance"),
        };
    }
}

export async function getAttendanceDashboard(filters: {
    from?: string;
    to?: string;
}): Promise<DashboardActionResult<AttendanceDashboardSummary>> {
    const parsed = attendanceRangeSchema.safeParse(filters);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the attendance date range.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can view attendance.");
        }
        const data = await getOrganizationAttendanceDashboardRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load attendance statistics.",
                "attendance",
            ),
        };
    }
}

export async function exportAttendanceCsv(filters: {
    from?: string;
    to?: string;
}): Promise<DashboardActionResult<string>> {
    const parsed = attendanceRangeSchema.safeParse(filters);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the attendance date range.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can export attendance.");
        }
        const data = await getOrganizationAttendanceExportRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to export attendance.",
                "attendance",
            ),
        };
    }
}

export async function getCorrectionRequests(filters: {
    status?: string;
    attendanceSessionId?: string;
} = {}): Promise<DashboardActionResult<CorrectionRequestListResult>> {
    const parsed = correctionRequestFiltersSchema.safeParse(filters);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the correction request filters.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult(
                "Only organization admins can review correction requests.",
            );
        }
        const data = await getOrganizationCorrectionRequestsRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load correction requests.",
                "attendance",
            ),
        };
    }
}

export async function dismissCorrectionRequest(
    input: DismissCorrectionRequestInput,
): Promise<DashboardActionResult<CorrectionRequestItem | null>> {
    const parsed = dismissCorrectionRequestPayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the dismissal details.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult(
                "Only organization admins can dismiss correction requests.",
            );
        }
        const data = await dismissOrganizationCorrectionRequestRequest(
            context.organizationId,
            parsed.data.correctionRequestId,
            { reason: parsed.data.reason ?? null },
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to dismiss the correction request.",
                "attendance",
            ),
        };
    }
}

export async function cleanupAttendanceHistory(): Promise<
    DashboardActionResult<AttendanceCleanupSummary>
> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult(
                "Only organization admins can delete attendance history.",
            );
        }
        const data = await deleteOrganizationAttendanceHistoryRequest(
            context.organizationId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to delete attendance history.",
                "attendance",
            ),
        };
    }
}
