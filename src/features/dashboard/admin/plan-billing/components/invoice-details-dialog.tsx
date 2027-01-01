"use client";

import type { ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";

import { useInvoice } from "../hooks/use-invoices";
import type { SupportedLocale } from "../types";
import {
    formatCurrency,
    formatDisplayDate,
    formatInvoiceInterval,
    formatInvoicePlan,
    formatNumber,
    getBillingErrorMessage,
    getInvoiceDisplayId,
    getInvoiceStatusLabel,
    humanizeToken,
} from "../utils/plan-billing";
import { InvoiceDetailsSkeleton } from "./plan-billing-skeletons";
import { InvoiceStatusPill } from "./invoice-status-pill";

interface InvoiceDetailsDialogProps {
    organizationId: string;
    invoiceId: string;
    locale: SupportedLocale;
    onClose: () => void;
}

interface DetailItemProps {
    label: string;
    children: ReactNode;
}

function DetailItem({ label, children }: DetailItemProps) {
    return (
        <div className="flex min-w-0 flex-col gap-1">
            <dt className="font-inter text-12 leading-4 text-gray-400">
                {label}
            </dt>
            <dd className="min-w-0 break-words font-inter text-14 leading-5 text-gray-950">
                {children}
            </dd>
        </div>
    );
}

/**
 * Invoice detail fetched from GET /orgs/{organization}/billing/invoices/{id}.
 * Every value is backend-driven and missing fields are shown as an em dash.
 */
export function InvoiceDetailsDialog({
    organizationId,
    invoiceId,
    locale,
    onClose,
}: InvoiceDetailsDialogProps) {
    const t = useTranslations("dashboardAdminPlanBilling");
    const tFeedback = useTranslations("dashboardAdminPlanBilling.feedback");
    const { data, error, isError, isFetching, isPending, refetch } = useInvoice(
        organizationId,
        invoiceId,
        true,
    );

    const invoice = data ?? null;
    const displayId = invoice ? getInvoiceDisplayId(invoice) : invoiceId;
    const errorMessage = isError
        ? getBillingErrorMessage(error, tFeedback, "invoiceFailed")
        : null;

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent size="md">
                <DialogHeader>
                    <DialogTitle>{t("invoices.details.title")}</DialogTitle>
                    <DialogDescription>
                        {t("invoices.details.description", {
                            invoice: displayId,
                        })}
                    </DialogDescription>
                </DialogHeader>

                <DialogBody className="flex flex-col gap-4">
                    {isPending && !invoice ? (
                        <InvoiceDetailsSkeleton
                            label={t("invoices.details.loading")}
                        />
                    ) : errorMessage && !invoice ? (
                        <DashboardErrorState
                            title={tFeedback("invoiceLoadErrorTitle")}
                            message={errorMessage}
                            retryLabel={tFeedback("retry")}
                            retryingLabel={tFeedback("retrying")}
                            isRetrying={isFetching}
                            onRetry={() => {
                                void refetch();
                            }}
                        />
                    ) : invoice ? (
                        <>
                            {errorMessage ? (
                                <div
                                    role="alert"
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error-500/30 bg-error-500/10 px-4 py-3"
                                >
                                    <p className="font-inter text-13 leading-5 text-error-500">
                                        {errorMessage}
                                    </p>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            void refetch();
                                        }}
                                        isLoading={isFetching}
                                        loadingText={tFeedback("retrying")}
                                    >
                                        <RefreshCw
                                            aria-hidden
                                            className="size-4"
                                        />
                                        {tFeedback("retry")}
                                    </Button>
                                </div>
                            ) : null}

                            <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                                <DetailItem
                                    label={t("invoices.details.number")}
                                >
                                    {invoice.number ?? "—"}
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.status")}
                                >
                                    <InvoiceStatusPill
                                        status={invoice.status}
                                        label={getInvoiceStatusLabel(
                                            invoice.status,
                                            t,
                                        )}
                                    />
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.plan")}
                                >
                                    {formatInvoicePlan(invoice, t)}
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.kind")}
                                >
                                    {invoice.kind
                                        ? humanizeToken(invoice.kind)
                                        : "—"}
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.interval")}
                                >
                                    {formatInvoiceInterval(
                                        invoice.interval,
                                        t,
                                    )}
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.seats")}
                                >
                                    {invoice.seats !== null
                                        ? formatNumber(invoice.seats, locale)
                                        : "—"}
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.subtotal")}
                                >
                                    <span dir="ltr" className="inline-block">
                                        {formatCurrency(
                                            invoice.subtotal,
                                            invoice.currency,
                                            locale,
                                        )}
                                    </span>
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.credit")}
                                >
                                    <span dir="ltr" className="inline-block">
                                        {formatCurrency(
                                            invoice.credit,
                                            invoice.currency,
                                            locale,
                                        )}
                                    </span>
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.amount")}
                                >
                                    <span dir="ltr" className="inline-block">
                                        {formatCurrency(
                                            invoice.amount,
                                            invoice.currency,
                                            locale,
                                        )}
                                    </span>
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.currency")}
                                >
                                    {invoice.currency ?? "—"}
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.periodStart")}
                                >
                                    {formatDisplayDate(
                                        invoice.periodStart,
                                        locale,
                                    )}
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.periodEnd")}
                                >
                                    {formatDisplayDate(
                                        invoice.periodEnd,
                                        locale,
                                    )}
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.dueAt")}
                                >
                                    {formatDisplayDate(invoice.dueAt, locale)}
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.paidAt")}
                                >
                                    {formatDisplayDate(invoice.paidAt, locale)}
                                </DetailItem>
                                <DetailItem
                                    label={t("invoices.details.createdAt")}
                                >
                                    {formatDisplayDate(
                                        invoice.createdAt,
                                        locale,
                                    )}
                                </DetailItem>
                                {invoice.lastError ? (
                                    <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
                                        <dt className="font-inter text-12 leading-4 text-gray-400">
                                            {t(
                                                "invoices.details.lastError",
                                            )}
                                        </dt>
                                        <dd className="min-w-0 break-words rounded-lg border border-error-500/30 bg-error-500/10 px-3 py-2 font-inter text-13 leading-5 text-error-500">
                                            {invoice.lastError}
                                        </dd>
                                    </div>
                                ) : null}
                            </dl>
                        </>
                    ) : (
                        <DashboardErrorState
                            title={tFeedback("invoiceLoadErrorTitle")}
                            message={
                                errorMessage ?? tFeedback("invoiceFailed")
                            }
                            retryLabel={tFeedback("retry")}
                            retryingLabel={tFeedback("retrying")}
                            isRetrying={isFetching}
                            onRetry={() => {
                                void refetch();
                            }}
                        />
                    )}
                </DialogBody>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t("invoices.details.close")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
