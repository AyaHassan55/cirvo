"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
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
import {
    ActionCell,
    DataTable,
    TextCell,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

import {
    useDeleteReportRecipient,
    useReportRecipients,
} from "../hooks/use-report-recipients";
import type { ReportRecipient } from "../types";
import {
    getRecipientPermissionSummary,
    getReportsErrorMessage,
} from "../utils/reports";
import { ReportRecipientDialog } from "./report-recipient-dialog";

interface ReportRecipientsSectionProps {
    organizationId: string | null;
}

export function ReportRecipientsSection({
    organizationId,
}: ReportRecipientsSectionProps) {
    const t = useTranslations("dashboardAdminReports.recipients");
    const tFeedback = useTranslations("dashboardAdminReports.feedback");

    const query = useReportRecipients(organizationId);
    const deleteMutation = useDeleteReportRecipient(organizationId);

    const [dialogTarget, setDialogTarget] = useState<
        { recipient: ReportRecipient | null } | null
    >(null);
    const [deleteTarget, setDeleteTarget] = useState<ReportRecipient | null>(
        null,
    );

    const recipients = query.data ?? [];

    const columns: DataTableColumn<ReportRecipient>[] = useMemo(
        () => [
            {
                id: "email",
                header: t("dialog.email"),
                width: 260,
                grow: true,
                cell: (recipient) => (
                    <TextCell className="font-medium">{recipient.email}</TextCell>
                ),
            },
            {
                id: "reports",
                header: t("dialog.permissions"),
                width: 260,
                cell: (recipient) => {
                    const flags = getRecipientPermissionSummary(recipient);
                    if (flags.length === 0) {
                        return (
                            <span className="text-12 text-gray-400">
                                {t("noAccess")}
                            </span>
                        );
                    }
                    return (
                        <span className="flex flex-wrap items-center gap-1.5">
                            {flags.includes("daily") ? (
                                <Badge variant="info">
                                    {t("flags.daily")}
                                </Badge>
                            ) : null}
                            {flags.includes("weekly") ? (
                                <Badge variant="success">
                                    {t("flags.weekly")}
                                </Badge>
                            ) : null}
                            {flags.includes("alerts") ? (
                                <Badge variant="warning">
                                    {t("flags.alerts")}
                                </Badge>
                            ) : null}
                        </span>
                    );
                },
            },
            {
                id: "actions",
                header: <span className="sr-only">{t("edit")}</span>,
                width: 172,
                cell: (recipient) => (
                    <ActionCell>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setDialogTarget({ recipient })
                            }
                            className="gap-1.5"
                        >
                            <Pencil aria-hidden className="size-3.5" />
                            {t("edit")}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeleteTarget(recipient)}
                            className="gap-1.5"
                        >
                            <Trash2 aria-hidden className="size-3.5" />
                            {t("delete")}
                        </Button>
                    </ActionCell>
                ),
            },
        ],
        [t],
    );

    const closeDeleteDialog = () => {
        if (deleteMutation.isPending) return;
        setDeleteTarget(null);
    };

    const handleDelete = async () => {
        if (!deleteTarget || deleteMutation.isPending) return;
        try {
            await deleteMutation.deleteReportRecipient(deleteTarget.id);
            setDeleteTarget(null);
        } catch {
            // Toast feedback is handled by the mutation hook.
        }
    };

    return (
        <section className="flex flex-col gap-4 rounded-[14px] border border-gray-200 bg-card p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="font-inter text-16 font-semibold leading-[22px] text-gray-950">
                        {t("title")}
                    </h2>
                    <p className="font-inter text-14 leading-5 text-gray-400">
                        {t("subtitle")}
                    </p>
                </div>
                <Button
                    type="button"
                    onClick={() => setDialogTarget({ recipient: null })}
                    className="h-10 shrink-0 gap-2"
                    disabled={!organizationId}
                >
                    <Plus aria-hidden className="size-4" />
                    {t("add")}
                </Button>
            </div>

            {query.isPending ? (
                <div
                    role="status"
                    aria-label={t("loading")}
                    className="flex flex-col gap-2"
                >
                    {[0, 1, 2].map((item) => (
                        <Skeleton
                            key={item}
                            className="h-14 w-full rounded-[10px]"
                        />
                    ))}
                </div>
            ) : query.isError ? (
                <DashboardErrorState
                    title={t("loadErrorTitle")}
                    message={getReportsErrorMessage(
                        query.error,
                        tFeedback,
                        "recipientsLoadFailed",
                    )}
                    retryLabel={tFeedback("retry")}
                    retryingLabel={tFeedback("retrying")}
                    isRetrying={query.isFetching}
                    onRetry={() => void query.refetch()}
                />
            ) : recipients.length === 0 ? (
                <div
                    role="status"
                    className="flex min-h-28 flex-col items-center justify-center gap-1 rounded-[10px] bg-[#f7f9fe] px-4 py-6 text-center"
                >
                    <p className="font-inter text-14 font-medium text-gray-950">
                        {t("emptyTitle")}
                    </p>
                    <p className="font-inter text-13 text-gray-400">
                        {t("emptyDescription")}
                    </p>
                </div>
            ) : (
                <DataTable
                    columns={columns}
                    rows={recipients}
                    rowKey={(recipient) => recipient.id}
                    rowHeight={56}
                    emptyMessage={t("emptyTitle")}
                />
            )}

            {dialogTarget && organizationId ? (
                <ReportRecipientDialog
                    organizationId={organizationId}
                    recipient={dialogTarget.recipient}
                    onClose={() => setDialogTarget(null)}
                />
            ) : null}

            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) closeDeleteDialog();
                }}
            >
                <DialogContent size="sm">
                    <DialogHeader>
                        <DialogTitle>{t("deleteDialog.title")}</DialogTitle>
                        <DialogDescription>
                            {t("deleteDialog.description", {
                                email: deleteTarget?.email ?? "",
                            })}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogBody className="hidden" />
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeDeleteDialog}
                            disabled={deleteMutation.isPending}
                        >
                            {t("deleteDialog.cancel")}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => void handleDelete()}
                            isLoading={deleteMutation.isPending}
                            loadingText={t("deleteDialog.deleting")}
                        >
                            {t("deleteDialog.confirm")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </section>
    );
}
