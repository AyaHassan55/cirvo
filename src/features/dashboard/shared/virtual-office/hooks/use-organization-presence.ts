"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    getOrganizationPresenceAction,
    reportOrganizationPresenceAction,
} from "../api/office-presence";
import type { ReportOrganizationPresenceInput } from "../types/office-api.types";
import { toOfficeError, unwrapOfficeResult } from "../utils/office";
import {
    getOfficeErrorMessage,
    type OfficeTranslate,
} from "../utils/office-messages";
import { officeKeys } from "./queryKeys";

export function useOrganizationPresence(
    organizationId: string | null,
    enabled = true,
) {
    const t = useTranslations("dashboardCommon.virtualOffice");

    return useQuery({
        queryKey: officeKeys.presence(organizationId ?? ""),
        enabled: Boolean(organizationId) && enabled,
        queryFn: async () => {
            try {
                return unwrapOfficeResult(
                    await getOrganizationPresenceAction(),
                );
            } catch (caught) {
                const translate = ((key: string, values?: Record<string, string | number>) =>
                    (t as unknown as OfficeTranslate)(key, values)) as OfficeTranslate;
                toast.error(
                    getOfficeErrorMessage(translate, toOfficeError(caught)),
                );
                throw caught;
            }
        },
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: false,
    });
}

export function usePresenceReportRequest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["virtual-office", "presence-report"],
        mutationFn: async (input: ReportOrganizationPresenceInput) =>
            unwrapOfficeResult(await reportOrganizationPresenceAction(input)),
        retry: false,
        gcTime: 0,
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: officeKeys.presenceAll(),
            });
        },
    });
}
