"use client";

import { useQuery } from "@tanstack/react-query";

import { getAvailablePlans } from "../api/plan-billing";
import type { SupportedLocale } from "../types";
import { BillingRequestError } from "../utils/plan-billing";
import { planBillingKeys } from "./query-keys";

/** Loads customer-facing plans from GET /plans?locale=. */
export function useAvailablePlans(
    locale: SupportedLocale,
    enabled = true,
) {
    return useQuery({
        queryKey: planBillingKeys.plans(locale),
        queryFn: async () => {
            const result = await getAvailablePlans(locale);
            if (!result.success) {
                throw new BillingRequestError(result.error);
            }
            return result.data;
        },
        enabled,
        staleTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}
