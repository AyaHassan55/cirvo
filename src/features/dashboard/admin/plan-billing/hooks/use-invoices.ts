"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getInvoice, getInvoices } from "../api/plan-billing";
import { BillingRequestError } from "../utils/plan-billing";
import { planBillingKeys } from "./query-keys";

/** Loads one page of invoices; previous rows stay visible while changing page. */
export function useInvoices(organizationId: string, page: number) {
    const normalizedPage = Math.max(1, Math.trunc(page));

    return useQuery({
        queryKey: planBillingKeys.invoiceList(organizationId, normalizedPage),
        queryFn: async () => {
            const result = await getInvoices(normalizedPage);
            if (!result.success) {
                throw new BillingRequestError(result.error);
            }
            return result.data;
        },
        placeholderData: keepPreviousData,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}

/** Loads a single invoice, used for details and post-checkout verification. */
export function useInvoice(
    organizationId: string,
    invoiceId: string | null,
    enabled = true,
) {
    return useQuery({
        queryKey: planBillingKeys.invoiceDetail(
            organizationId,
            invoiceId ?? "",
        ),
        queryFn: async () => {
            if (!invoiceId) {
                throw new BillingRequestError({
                    code: "VALIDATION",
                    message: "Invoice id is required.",
                });
            }
            const result = await getInvoice(invoiceId);
            if (!result.success) {
                throw new BillingRequestError(result.error);
            }
            return result.data;
        },
        enabled: enabled && Boolean(invoiceId),
        staleTime: 0,
        refetchOnWindowFocus: false,
        retry: 1,
    });
}
