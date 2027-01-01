"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";

import {
    useDownloadInvoicePdf,
    usePayInvoice,
} from "../hooks/use-billing-mutations";
import { useInvoices } from "../hooks/use-invoices";
import type { Invoice, SupportedLocale } from "../types";
import {
    buildBillingReturnPath,
    formatCurrency,
    formatInvoicePlan,
    formatMonthYear,
    getBillingErrorMessage,
    getInvoiceDisplayId,
    getInvoiceStatusLabel,
    getSafeCheckoutUrl,
    isRtlLocale,
} from "../utils/plan-billing";
import { InvoiceDetailsDialog } from "./invoice-details-dialog";
import { InvoiceStatusPill } from "./invoice-status-pill";

interface InvoicesCardProps {
    organizationId: string;
    locale: SupportedLocale;
}

const EMPTY_INVOICES: Invoice[] = [];

/**
 * "Invoices" card (Figma 360:18668 → table 360:18671). The shared `DataTable`
 * is reused with the Figma body geometry: 26px column gap, 39px header,
 * 65px rows, `#F2F2F3` header, transparent rows separated by `#DDE3F2`.
 * Data is paginated from GET /orgs/{organization}/billing/invoices.
 */
export function InvoicesCard({ organizationId, locale }: InvoicesCardProps) {
    const t = useTranslations("dashboardAdminPlanBilling");
    const tFeedback = useTranslations("dashboardAdminPlanBilling.feedback");
    const isRtl = isRtlLocale(locale);

    const [page, setPage] = useState(1);
    const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(
        null,
    );
    const [redirectingInvoiceId, setRedirectingInvoiceId] = useState<
        string | null
    >(null);

    const query = useInvoices(organizationId, page);
    const pay = usePayInvoice(organizationId);
    const pdf = useDownloadInvoicePdf();

    const data = query.data;
    const invoices = data?.invoices ?? EMPTY_INVOICES;
    const meta = data?.meta;

    const isInitialLoading = query.isPending && !data;
    const errorMessage = query.isError
        ? getBillingErrorMessage(query.error, tFeedback, "invoicesLoadFailed")
        : null;

    // If the server reports fewer pages than the requested one (for example
    // after the invoice list changes), clamp the displayed page immediately.
    if (meta && page > meta.lastPage) {
        setPage(meta.lastPage);
    }

    const handlePay = async (invoice: Invoice) => {
        if (redirectingInvoiceId || pay.isPending) return;
        setRedirectingInvoiceId(invoice.id);
        try {
            const result = await pay.payInvoice({
                invoiceId: invoice.id,
                returnPath: buildBillingReturnPath(locale, invoice.id),
            });
            const checkoutUrl = getSafeCheckoutUrl(result.checkoutUrl);
            if (!checkoutUrl) {
                toast.error(tFeedback("checkoutInvalid"));
                setRedirectingInvoiceId(null);
                return;
            }
            // Only redirect to the provider URL returned by the backend.
            window.location.assign(checkoutUrl);
        } catch {
            setRedirectingInvoiceId(null);
        }
    };

    const handleDownload = async (invoiceId: string) => {
        try {
            await pdf.downloadInvoicePdf(invoiceId);
        } catch {
            // Toast feedback is handled by the mutation hook.
        }
    };

    const columns: DataTableColumn<Invoice>[] = [
        {
            id: "month",
            header: t("invoices.table.month"),
            width: 320,
            grow: true,
            cell: (row) => {
                const monthLabel =
                    formatMonthYear(row.periodStart ?? row.createdAt, locale) ??
                    "—";
                const displayId = getInvoiceDisplayId(row);
                return (
                    <button
                        type="button"
                        onClick={() => setSelectedInvoiceId(row.id)}
                        aria-label={t("invoices.table.viewDetails", {
                            invoice: displayId,
                        })}
                        className="flex min-w-0 max-w-full flex-col items-start gap-0.5 rounded-md text-start outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <span className="block w-full truncate font-inter text-14 leading-5 text-gray-950">
                            {monthLabel}
                        </span>
                        {row.number ? (
                            <span className="block w-full truncate font-inter text-12 leading-4 text-gray-400">
                                {row.number}
                            </span>
                        ) : null}
                    </button>
                );
            },
        },
        {
            id: "plan",
            header: t("invoices.table.plan"),
            width: 200,
            cell: (row) => (
                <span className="block truncate font-inter text-14 leading-5 text-gray-950">
                    {formatInvoicePlan(row, t)}
                </span>
            ),
        },
        {
            id: "amount",
            header: t("invoices.table.amount"),
            width: 120,
            cell: (row) => (
                <span
                    dir="ltr"
                    className="block truncate font-inter text-14 leading-5 text-gray-950"
                >
                    {formatCurrency(row.amount, row.currency, locale)}
                </span>
            ),
        },
        {
            id: "status",
            header: t("invoices.table.status"),
            width: 130,
            cell: (row) => (
                <InvoiceStatusPill
                    status={row.status}
                    label={getInvoiceStatusLabel(row.status, t)}
                />
            ),
        },
        {
            id: "action",
            header: "",
            width: 210,
            cell: (row) => {
                const displayId = getInvoiceDisplayId(row);
                const isPayingThis =
                    pay.pendingInvoiceId === row.id ||
                    redirectingInvoiceId === row.id;
                const isDownloadingThis = pdf.pendingInvoiceId === row.id;

                return (
                    <div className="flex flex-wrap items-center gap-2">
                        {row.payable ? (
                            <Button
                                type="button"
                                variant="gradient"
                                size="sm"
                                onClick={() => void handlePay(row)}
                                isLoading={isPayingThis}
                                loadingText={t("invoices.paying")}
                                disabled={
                                    Boolean(redirectingInvoiceId) ||
                                    pay.isPending
                                }
                                className="h-9 rounded-lg px-3 font-pjs text-12 font-semibold"
                            >
                                {t("invoices.payNow")}
                            </Button>
                        ) : null}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => void handleDownload(row.id)}
                            isLoading={isDownloadingThis}
                            loadingText={t("invoices.downloadPdf")}
                            disabled={
                                pdf.isPending || Boolean(redirectingInvoiceId)
                            }
                            aria-label={t("invoices.downloadPdfAria", {
                                invoice: displayId,
                            })}
                            className="h-9 rounded-lg px-3 font-pjs text-12 font-semibold text-gray-400"
                        >
                            {t("invoices.downloadPdf")}
                        </Button>
                    </div>
                );
            },
        },
    ];

    const canGoPrevious = (meta?.currentPage ?? 1) > 1;
    const canGoNext =
        Boolean(meta) && (meta?.currentPage ?? 1) < (meta?.lastPage ?? 1);

    return (
        <section
            aria-busy={query.isFetching}
            className="flex flex-col gap-3.5 rounded-3xl border border-[#C3C6CA] bg-white p-5 dark:border-border dark:bg-card"
        >
            <h2 className="font-inter text-16 font-semibold leading-5.5 text-gray-950">
                {t("invoices.title")}
            </h2>

            {errorMessage && !data ? (
                <DashboardErrorState
                    title={tFeedback("invoicesLoadErrorTitle")}
                    message={errorMessage}
                    retryLabel={tFeedback("retry")}
                    retryingLabel={tFeedback("retrying")}
                    isRetrying={query.isFetching}
                    onRetry={() => {
                        void query.refetch();
                    }}
                />
            ) : (
                <>
                    {errorMessage && data ? (
                        <div
                            role="alert"
                            className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-error-500/30 bg-error-500/10 px-4 py-3"
                        >
                            <p className="font-inter text-14 leading-5 text-error-500">
                                {errorMessage}
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    void query.refetch();
                                }}
                                isLoading={query.isFetching}
                                loadingText={tFeedback("retrying")}
                            >
                                <RefreshCw aria-hidden className="size-4" />
                                {tFeedback("retry")}
                            </Button>
                        </div>
                    ) : null}

                    <div
                        className={
                            query.isFetching && !query.isPending
                                ? "opacity-60 transition-opacity"
                                : undefined
                        }
                    >
                        <DataTable
                            columns={columns}
                            rows={invoices}
                            rowKey={(row) => row.id}
                            rowHeight={65}
                            headerHeight={39}
                            columnGap={26}
                            headerBodyGap={0}
                            className="w-full"
                            headerClassName="bg-[#F2F2F3] dark:bg-muted"
                            rowClassName="rounded-none border-b border-dashboard-members-border !bg-transparent"
                            loading={isInitialLoading}
                            emptyMessage={t("invoices.table.empty")}
                        />
                    </div>

                    {meta && meta.total > 0 ? (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashboard-members-border pt-3.5">
                            <p className="font-inter text-12 leading-4 text-gray-400">
                                {t("invoices.pagination.summary", {
                                    from: meta.from ?? 0,
                                    to: meta.to ?? 0,
                                    total: meta.total,
                                })}
                            </p>

                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        !canGoPrevious || query.isFetching
                                    }
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(1, current - 1),
                                        )
                                    }
                                    className="gap-1"
                                >
                                    {isRtl ? (
                                        <ChevronRight
                                            aria-hidden
                                            className="size-4"
                                        />
                                    ) : (
                                        <ChevronLeft
                                            aria-hidden
                                            className="size-4"
                                        />
                                    )}
                                    {t("invoices.pagination.previous")}
                                </Button>

                                <span className="px-1 font-inter text-12 leading-4 text-gray-400">
                                    {t("invoices.pagination.page", {
                                        current: meta.currentPage,
                                        total: meta.lastPage,
                                    })}
                                </span>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        !canGoNext || query.isFetching
                                    }
                                    onClick={() =>
                                        setPage((current) => current + 1)
                                    }
                                    className="gap-1"
                                >
                                    {t("invoices.pagination.next")}
                                    {isRtl ? (
                                        <ChevronLeft
                                            aria-hidden
                                            className="size-4"
                                        />
                                    ) : (
                                        <ChevronRight
                                            aria-hidden
                                            className="size-4"
                                        />
                                    )}
                                </Button>
                            </div>
                        </div>
                    ) : null}
                </>
            )}

            {selectedInvoiceId ? (
                <InvoiceDetailsDialog
                    organizationId={organizationId}
                    invoiceId={selectedInvoiceId}
                    locale={locale}
                    onClose={() => setSelectedInvoiceId(null)}
                />
            ) : null}
        </section>
    );
}
