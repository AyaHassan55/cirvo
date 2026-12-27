"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { getRecordings } from "../api/actions";
import type { RecordingsListResult, RecordingsQueryParams, RecordingStatus, UploadStatus } from "../types";
import { RecordingsRequestError } from "../utils/recordings";
import { recordingKeys } from "./queryKeys";

export function useRecordings(
    organizationId: string,
    filters: {
        workspaceId?: string | null;
        roomId?: string | null;
        status?: string | null;
        uploadStatus?: string | null;
        from?: string | null;
        to?: string | null;
        search?: string | null;
        page?: number | null;
    } = {},
) {
    const t = useTranslations("dashboard.recordings.feedback");

    return useQuery({
        queryKey: recordingKeys.list(organizationId, filters),
        queryFn: async (): Promise<RecordingsListResult> => {
            const cleanFilters: RecordingsQueryParams = {};
            if (filters.workspaceId) cleanFilters.workspaceId = filters.workspaceId;
            if (filters.roomId) cleanFilters.roomId = filters.roomId;
            if (filters.status) cleanFilters.status = filters.status as RecordingStatus;
            if (filters.uploadStatus) cleanFilters.uploadStatus = filters.uploadStatus as UploadStatus;
            if (filters.from) cleanFilters.from = filters.from;
            if (filters.to) cleanFilters.to = filters.to;
            if (filters.search) cleanFilters.search = filters.search;
            if (filters.page) cleanFilters.page = filters.page;

            const result = await getRecordings(cleanFilters);

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }

            return result.data;
        },
        enabled: Boolean(organizationId),
        placeholderData: (previousData) => previousData,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}
