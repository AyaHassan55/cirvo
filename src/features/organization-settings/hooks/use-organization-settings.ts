"use client";

import { useQuery } from "@tanstack/react-query";

import { getOrganizationSettings } from "../api/organization-settings";
import { OrganizationSettingsRequestError } from "../utils/organization-settings";
import { organizationSettingsKeys } from "./queryKeys";

/**
 * Loads the current user's organization settings through the server action.
 * Backend cookies stay on the server; only the organization resource reaches
 * the browser.
 */
export function useOrganizationSettings() {
    return useQuery({
        queryKey: organizationSettingsKeys.current(),
        queryFn: async () => {
            const result = await getOrganizationSettings();

            if (!result.success) {
                throw new OrganizationSettingsRequestError(result.error);
            }

            return result.data;
        },
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
