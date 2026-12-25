import type {
    AttendanceRecordFilters,
} from "../types";

export const attendanceKeys = {
    all: ["attendance"] as const,
    forOrganization: (organizationId: string) =>
        [...attendanceKeys.all, organizationId] as const,
    records: (
        organizationId: string,
        filters: AttendanceRecordFilters,
    ) =>
        [
            ...attendanceKeys.forOrganization(organizationId),
            "records",
            filters.from ?? "",
            filters.to ?? "",
            filters.status ?? "all",
            filters.role ?? "all",
        ] as const,
    dashboard: (
        organizationId: string,
        filters: { from?: string; to?: string },
    ) =>
        [
            ...attendanceKeys.forOrganization(organizationId),
            "dashboard",
            filters.from ?? "",
            filters.to ?? "",
        ] as const,
    correctionRequests: (
        organizationId: string,
        filters: { status?: string; attendanceSessionId?: string } = {},
    ) =>
        [
            ...attendanceKeys.forOrganization(organizationId),
            "correction-requests",
            filters.status ?? "",
            filters.attendanceSessionId ?? "",
        ] as const,
    exportCsv: (
        organizationId: string,
        filters: { from?: string; to?: string },
    ) =>
        [
            ...attendanceKeys.forOrganization(organizationId),
            "export",
            filters.from ?? "",
            filters.to ?? "",
        ] as const,
    dismissCorrectionRequest: (
        organizationId: string,
        correctionRequestId: string,
    ) =>
        [
            ...attendanceKeys.forOrganization(organizationId),
            "correction-requests",
            "dismiss",
            correctionRequestId,
        ] as const,
    cleanupHistory: (organizationId: string) =>
        [...attendanceKeys.forOrganization(organizationId), "cleanup"] as const,
};
