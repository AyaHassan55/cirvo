"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { getRecording } from "../api/actions";
import type { RecordingResource } from "../types";
import { RecordingsRequestError } from "../utils/recordings";
import { recordingKeys } from "./queryKeys";

export function useRecording(
    organizationId: string,
    recordingId: string,
) {
    const t = useTranslations("dashboard.recordings.feedback");

    return useQuery({
        queryKey: recordingKeys.detail(organizationId, recordingId),
        queryFn: async (): Promise<RecordingResource> => {
            const result = await getRecording(recordingId);

            if (!result.success) {
                throw new RecordingsRequestError(result.error);
            }

            return result.data;
        },
        enabled: Boolean(organizationId) && Boolean(recordingId),
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}
