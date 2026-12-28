"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    cancelSubscription,
    downloadInvoicePdf,
    payInvoice,
    resumeSubscription,
    startPlanCheckout,
} from "../api/plan-billing";
import type {
    CheckoutBillingInput,
    InvoicePdfResult,
    PayInvoiceInput,
} from "../types";
import {
    BillingRequestError,
    getBillingErrorMessage,
} from "../utils/plan-billing";
import { planBillingKeys } from "./query-keys";

function useInvalidateBilling(organizationId: string) {
    const queryClient = useQueryClient();
    return () =>
        Promise.all([
            queryClient.invalidateQueries({
                queryKey: planBillingKeys.billing(organizationId),
            }),
            queryClient.invalidateQueries({
                queryKey: planBillingKeys.invoicesRoot(organizationId),
            }),
        ]);
}

/** Starts checkout; returns the backend-provided checkout URL. */
export function useCheckoutPlan(organizationId: string) {
    const t = useTranslations("dashboardAdminPlanBilling.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: [...planBillingKeys.all, "checkout", organizationId],
        mutationFn: async (input: CheckoutBillingInput) => {
            const result = await startPlanCheckout(input);
            if (!result.success) {
                throw new BillingRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: planBillingKeys.billing(organizationId),
            });
            void queryClient.invalidateQueries({
                queryKey: planBillingKeys.invoicesRoot(organizationId),
            });
        },
        onError: (error) => {
            toast.error(getBillingErrorMessage(error, t, "checkoutFailed"));
        },
    });

    return {
        startCheckout: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}

export function useCancelSubscription(organizationId: string) {
    const t = useTranslations("dashboardAdminPlanBilling.feedback");
    const invalidateBilling = useInvalidateBilling(organizationId);

    const mutation = useMutation({
        mutationKey: [...planBillingKeys.all, "cancel", organizationId],
        mutationFn: async () => {
            const result = await cancelSubscription();
            if (!result.success) {
                throw new BillingRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: async () => {
            await invalidateBilling();
            toast.success(t("cancelSuccess"));
        },
        onError: (error) => {
            toast.error(getBillingErrorMessage(error, t, "cancelFailed"));
        },
    });

    return {
        cancelSubscription: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}

export function useResumeSubscription(organizationId: string) {
    const t = useTranslations("dashboardAdminPlanBilling.feedback");
    const invalidateBilling = useInvalidateBilling(organizationId);

    const mutation = useMutation({
        mutationKey: [...planBillingKeys.all, "resume", organizationId],
        mutationFn: async () => {
            const result = await resumeSubscription();
            if (!result.success) {
                throw new BillingRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: async () => {
            await invalidateBilling();
            toast.success(t("resumeSuccess"));
        },
        onError: (error) => {
            toast.error(getBillingErrorMessage(error, t, "resumeFailed"));
        },
    });

    return {
        resumeSubscription: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}

/** Starts paying an open invoice; returns the backend-provided checkout URL. */
export function usePayInvoice(organizationId: string) {
    const t = useTranslations("dashboardAdminPlanBilling.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: [...planBillingKeys.all, "pay", organizationId],
        mutationFn: async (input: PayInvoiceInput) => {
            const result = await payInvoice(input);
            if (!result.success) {
                throw new BillingRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: planBillingKeys.billing(organizationId),
            });
            void queryClient.invalidateQueries({
                queryKey: planBillingKeys.invoicesRoot(organizationId),
            });
        },
        onError: (error) => {
            toast.error(getBillingErrorMessage(error, t, "payFailed"));
        },
    });

    return {
        payInvoice: mutation.mutateAsync,
        isPending: mutation.isPending,
        pendingInvoiceId: mutation.isPending
            ? mutation.variables?.invoiceId
            : undefined,
    };
}

function savePdfToBrowser(data: InvoicePdfResult): void {
    const binary = window.atob(data.base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
    }
    const blob = new Blob([bytes], {
        type: data.contentType || "application/pdf",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = data.filename || "invoice.pdf";
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Downloads an invoice PDF through the server action and saves it locally. */
export function useDownloadInvoicePdf() {
    const t = useTranslations("dashboardAdminPlanBilling.feedback");

    const mutation = useMutation({
        mutationKey: [...planBillingKeys.all, "download-invoice-pdf"],
        mutationFn: async (invoiceId: string) => {
            const result = await downloadInvoicePdf(invoiceId);
            if (!result.success) {
                throw new BillingRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: (data) => {
            try {
                savePdfToBrowser(data);
                toast.success(t("pdfDownloaded"));
            } catch {
                toast.error(t("pdfFailed"));
            }
        },
        onError: (error) => {
            toast.error(getBillingErrorMessage(error, t, "pdfFailed"));
        },
    });

    return {
        downloadInvoicePdf: mutation.mutateAsync,
        isPending: mutation.isPending,
        pendingInvoiceId: mutation.isPending
            ? mutation.variables
            : undefined,
    };
}
