"use client";

import { useQuery } from "@tanstack/react-query";

import { getBillingSummary } from "../api/plan-billing";
import { BillingRequestError } from "../utils/plan-billing";
import { planBillingKeys } from "./query-keys";

/** Loads the organization billing overview (subscription, usage, limits). */
export function useBilling(organizationId: string) {
    return useQuery({
        queryKey: planBillingKeys.billing(organizationId),
        queryFn: async () => {
            const result = await getBillingSummary();
            if (!result.success) {
                throw new BillingRequestError(result.error);
            }
            return result.data;
        },
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}
