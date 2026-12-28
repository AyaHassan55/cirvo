"use client";

import { useEffect, useState } from "react";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import {
    AlertTriangle,
    CheckCircle2,
    Info,
    Loader2,
    RefreshCw,
    X,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { planBillingKeys } from "../hooks/query-keys";
import { useInvoice } from "../hooks/use-invoices";
import {
    forgetCheckoutInvoice,
    getBillingErrorMessage,
    getInvoiceDisplayId,
    getInvoiceStatusLabel,
    isInvoicePaidConfirmed,
    readCheckoutInvoice,
} from "../utils/plan-billing";

interface CheckoutReturnBannerProps {
    organizationId: string;
    returnedInvoiceId: string | null;
    checkoutRef: string | null;
}

const BANNER_CLASS = {
    info: "border-dashboard-members-border bg-card text-gray-950",
    success:
        "border-dashboard-members-active/40 bg-dashboard-members-active/10 text-gray-950",
    warning:
        "border-warning-500/40 bg-warning-500/10 text-gray-950",
    error: "border-error-500/40 bg-error-500/10 text-gray-950",
} as const;

const ICON_CLASS = {
    info: "text-dashboard-members-pending",
    success: "text-dashboard-members-active",
    warning: "text-warning-500",
    error: "text-error-500",
} as const;

/**
 * Shown only when the backend payment provider sends the payer back to the
 * billing page (`return_path`). It refetches billing and invoices, then
 * reports the invoice's actual backend status — it never marks a payment as
 * confirmed without a paid invoice from the API.
 */
export function CheckoutReturnBanner({
    organizationId,
    returnedInvoiceId,
    checkoutRef,
}: CheckoutReturnBannerProps) {
    const t = useTranslations("dashboardAdminPlanBilling.return");
    const tBilling = useTranslations("dashboardAdminPlanBilling");
    const tFeedback = useTranslations("dashboardAdminPlanBilling.feedback");
    const queryClient = useQueryClient();

    const [resolvedInvoiceId] = useState<string | null>(
        () =>
            returnedInvoiceId ??
            (checkoutRef ? readCheckoutInvoice(checkoutRef) : null),
    );
    const [dismissed, setDismissed] = useState(false);
    const [refreshSettled, setRefreshSettled] = useState(false);
    const [isManualRefreshing, setIsManualRefreshing] = useState(false);

    const billingFetching = useIsFetching({
        queryKey: planBillingKeys.billing(organizationId),
    });
    const invoicesFetching = useIsFetching({
        queryKey: planBillingKeys.invoicesRoot(organizationId),
    });

    const invoiceQuery = useInvoice(
        organizationId,
        resolvedInvoiceId,
        Boolean(resolvedInvoiceId),
    );

    // Refetch billing + invoices when the payer returns from the provider.
    useEffect(() => {
        let active = true;

        const refresh = async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: planBillingKeys.billing(organizationId),
                }),
                queryClient.invalidateQueries({
                    queryKey: planBillingKeys.invoicesRoot(organizationId),
                }),
            ]);
        };

        void refresh().finally(() => {
            if (active) setRefreshSettled(true);
        });

        return () => {
            active = false;
        };
    }, [organizationId, queryClient]);

    const refreshAll = (): void => {
        setIsManualRefreshing(true);
        const invalidations = [
            queryClient.invalidateQueries({
                queryKey: planBillingKeys.billing(organizationId),
            }),
            queryClient.invalidateQueries({
                queryKey: planBillingKeys.invoicesRoot(organizationId),
            }),
        ];
        if (resolvedInvoiceId) {
            invalidations.push(
                queryClient.invalidateQueries({
                    queryKey: planBillingKeys.invoiceDetail(
                        organizationId,
                        resolvedInvoiceId,
                    ),
                }),
            );
        }
        void Promise.all(invalidations).finally(() => {
            setIsManualRefreshing(false);
        });
    };

    const dismiss = () => {
        setDismissed(true);
        if (checkoutRef) forgetCheckoutInvoice(checkoutRef);
    };

    if (dismissed) return null;

    const invoice = invoiceQuery.data ?? null;
    const isChecking =
        !refreshSettled ||
        billingFetching > 0 ||
        invoicesFetching > 0 ||
        (Boolean(resolvedInvoiceId) &&
            (invoiceQuery.isPending || invoiceQuery.isFetching));

    let tone: keyof typeof BANNER_CLASS = "info";
    let icon = <Info aria-hidden className={`size-5 shrink-0 ${ICON_CLASS.info}`} />;
    let title = t("returnedTitle");
    let description = t("returnedDescription");
    let showRefresh = false;
    let role: "status" | "alert" = "status";

    if (isChecking) {
        icon = (
            <Loader2
                aria-hidden
                className="size-5 shrink-0 animate-spin text-dashboard-members-pending"
            />
        );
        title = t("checking");
        description = "";
    } else if (resolvedInvoiceId && invoiceQuery.isError) {
        tone = "error";
        role = "alert";
        icon = (
            <AlertTriangle
                aria-hidden
                className={`size-5 shrink-0 ${ICON_CLASS.error}`}
            />
        );
        title = t("errorTitle");
        description = getBillingErrorMessage(
            invoiceQuery.error,
            tFeedback,
            "invoiceFailed",
        );
        showRefresh = true;
    } else if (invoice) {
        const displayId = getInvoiceDisplayId(invoice);
        if (isInvoicePaidConfirmed(invoice)) {
            tone = "success";
            icon = (
                <CheckCircle2
                    aria-hidden
                    className={`size-5 shrink-0 ${ICON_CLASS.success}`}
                />
            );
            title = t("confirmedTitle");
            description = t("confirmedDescription", { invoice: displayId });
        } else {
            tone = "warning";
            icon = (
                <AlertTriangle
                    aria-hidden
                    className={`size-5 shrink-0 ${ICON_CLASS.warning}`}
                />
            );
            title = t("pendingTitle");
            description = t("pendingDescription", {
                invoice: displayId,
                status: getInvoiceStatusLabel(invoice.status, tBilling),
            });
            showRefresh = true;
        }
    } else if (resolvedInvoiceId) {
        tone = "warning";
        icon = (
            <AlertTriangle
                aria-hidden
                className={`size-5 shrink-0 ${ICON_CLASS.warning}`}
            />
        );
        title = t("pendingTitle");
        description = t("pendingDescription", {
            invoice: resolvedInvoiceId,
            status: "—",
        });
        showRefresh = true;
    }

    const isRetrying = isManualRefreshing || (invoiceQuery.isFetching && !isChecking);

    return (
        <div
            role={role}
            aria-live="polite"
            className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-start sm:justify-between ${BANNER_CLASS[tone]}`}
        >
            <div className="flex min-w-0 items-start gap-3">
                {icon}
                <div className="flex min-w-0 flex-col gap-1">
                    <p className="font-inter text-15 font-semibold leading-5.5 text-gray-950">
                        {title}
                    </p>
                    {description ? (
                        <p className="font-inter text-13 leading-5 text-gray-400">
                            {description}
                        </p>
                    ) : null}
                </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
                {showRefresh ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={refreshAll}
                        isLoading={isRetrying}
                        loadingText={t("refreshing")}
                    >
                        <RefreshCw aria-hidden className="size-4" />
                        {t("refresh")}
                    </Button>
                ) : null}
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={dismiss}
                    className="gap-1.5 text-gray-400 hover:text-gray-950"
                >
                    <X aria-hidden className="size-4" />
                    {t("dismiss")}
                </Button>
            </div>
        </div>
    );
}
