/**
 * Centralized TanStack Query keys for the recordings and Google
 * integrations (Drive / Calendar) feature.
 *
 * Query keys include the organization ID and any active filters so that
 * switching organizations or filters never reuses stale data.
 */
export const recordingKeys = {
    all: ["recordings"] as const,
    list: (organizationId: string, filters: RecordingsFilters) =>
        [
            ...recordingKeys.all,
            "list",
            organizationId,
            {
                workspaceId: filters.workspaceId ?? null,
                roomId: filters.roomId ?? null,
                status: filters.status ?? null,
                uploadStatus: filters.uploadStatus ?? null,
                from: filters.from ?? null,
                to: filters.to ?? null,
                search: filters.search ?? null,
                page: filters.page ?? null,
            },
        ] as const,
    detail: (organizationId: string, recordingId: string) =>
        [...recordingKeys.all, "detail", organizationId, recordingId] as const,
    drive: (organizationId: string) =>
        [...recordingKeys.all, "drive", organizationId] as const,
    calendar: (organizationId: string) =>
        [...recordingKeys.all, "calendar", organizationId] as const,
    mutations: {
        start: () => [...recordingKeys.all, "mutation", "start"] as const,
        stop: () => [...recordingKeys.all, "mutation", "stop"] as const,
        retry: () => [...recordingKeys.all, "mutation", "retry"] as const,
        delete: () => [...recordingKeys.all, "mutation", "delete"] as const,
        driveConnect: () =>
            [...recordingKeys.all, "mutation", "drive-connect"] as const,
        driveDisconnect: () =>
            [...recordingKeys.all, "mutation", "drive-disconnect"] as const,
        calendarConnect: () =>
            [...recordingKeys.all, "mutation", "calendar-connect"] as const,
        calendarDisconnect: () =>
            [...recordingKeys.all, "mutation", "calendar-disconnect"] as const,
    },
} as const;

export interface RecordingsFilters {
    workspaceId?: string | null;
    roomId?: string | null;
    status?: string | null;
    uploadStatus?: string | null;
    from?: string | null;
    to?: string | null;
    search?: string | null;
    page?: number | null;
}
