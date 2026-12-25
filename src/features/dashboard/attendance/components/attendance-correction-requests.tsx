"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, XCircle } from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

import { useDismissCorrectionRequest, useCorrectionRequests } from "../hooks/use-review-and-cleanup";
import type { CorrectionRequestItem } from "../types";
import {
    formatDateTimeValue,
    getAttendanceErrorMessage,
    normalizeReasonInput,
} from "../utils/attendance";
import { ATTENDANCE_REASON_MAX_LENGTH } from "../schemas/attendance.schema";

interface CorrectionRequestsSectionProps {
    organizationId: string | null;
}

function getRequesterName(
    request: CorrectionRequestItem,
    fallback: string,
): string {
    return (
        request.attendance?.memberName ??
        request.requestedBy?.name ??
        fallback
    );
}

export function CorrectionRequestsSection({
    organizationId,
}: CorrectionRequestsSectionProps) {
    const t = useTranslations("dashboardAttendance.review");
    const tFeedback = useTranslations("dashboardAttendance.feedback");
    const locale = useLocale();

    const query = useCorrectionRequests(organizationId, { status: "pending" });
    const { dismissCorrectionRequest, isPending } =
        useDismissCorrectionRequest(organizationId);

    const [target, setTarget] = useState<CorrectionRequestItem | null>(null);
    const [reason, setReason] = useState("");
    const [reasonError, setReasonError] = useState<string | null>(null);

    const closeDialog = () => {
        if (isPending) return;
        setTarget(null);
        setReason("");
        setReasonError(null);
    };

    const openDialog = (item: CorrectionRequestItem) => {
        setTarget(item);
        setReason("");
        setReasonError(null);
    };

    const handleConfirm = async () => {
        if (!target || isPending) return;
        if (reason.trim().length > ATTENDANCE_REASON_MAX_LENGTH) {
            setReasonError(t("validationReason"));
            return;
        }
        try {
            await dismissCorrectionRequest({
                correctionRequestId: target.id,
                reason: normalizeReasonInput(reason),
            });
            setTarget(null);
            setReason("");
            setReasonError(null);
        } catch {
            // Toast feedback is handled by the mutation hook; keep the dialog
            // and the entered reason so the admin can retry.
        }
    };

    const requests = query.data?.items ?? [];

    return (
        <section className="flex flex-col gap-4 rounded-[14px] border border-gray-200 bg-card p-5">
            <div className="flex flex-col gap-1">
                <h2 className="font-inter text-16 font-semibold leading-[22px] text-gray-950">
                    {t("title")}
                </h2>
                <p className="font-inter text-14 leading-5 text-gray-400">
                    {t("subtitle")}
                </p>
            </div>

            {query.isPending ? (
                <div
                    role="status"
                    aria-label={t("loading")}
                    className="flex flex-col gap-3"
                >
                    {[0, 1, 2].map((item) => (
                        <div
                            key={item}
                            className="flex flex-col gap-2 rounded-[10px] border border-gray-200 p-4"
                        >
                            <Skeleton className="h-4 w-48 max-w-full" />
                            <Skeleton className="h-3.5 w-72 max-w-full" />
                        </div>
                    ))}
                </div>
            ) : query.isError ? (
                <DashboardErrorState
                    title={t("loadErrorTitle")}
                    message={getAttendanceErrorMessage(
                        query.error,
                        tFeedback,
                        "requestsLoadFailed",
                    )}
                    retryLabel={tFeedback("retry")}
                    retryingLabel={tFeedback("retrying")}
                    isRetrying={query.isFetching}
                    onRetry={() => void query.refetch()}
                />
            ) : requests.length === 0 ? (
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
                <ul className="flex flex-col gap-3">
                    {requests.map((item) => {
                        const name = getRequesterName(
                            item,
                            t("unknownRequester"),
                        );
                        const attendance = item.attendance;
                        return (
                            <li
                                key={item.id}
                                className="flex flex-col gap-3 rounded-[10px] border border-gray-200 p-4 sm:flex-row sm:items-start sm:justify-between"
                            >
                                <div className="flex min-w-0 flex-col gap-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-inter text-14 font-semibold text-gray-950">
                                            {name}
                                        </p>
                                        {attendance?.status ? (
                                            <Badge variant="warning">
                                                {attendance.status}
                                            </Badge>
                                        ) : null}
                                    </div>
                                    <p className="font-inter text-13 text-gray-400">
                                        {t("requestedBy", {
                                            name:
                                                item.requestedBy?.name ??
                                                t("unknownRequester"),
                                        })}
                                    </p>
                                    <p className="font-inter text-14 leading-5 text-gray-950">
                                        {item.reason || t("noReason")}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-inter text-12 text-gray-400">
                                        {attendance?.localDate ? (
                                            <span>{attendance.localDate}</span>
                                        ) : null}
                                        {item.createdAt ? (
                                            <span>
                                                {t("submittedAt", {
                                                    date: formatDateTimeValue(
                                                        item.createdAt,
                                                        locale,
                                                    ),
                                                })}
                                            </span>
                                        ) : null}
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => openDialog(item)}
                                    className="h-9 shrink-0 gap-2 text-gray-950"
                                >
                                    <XCircle aria-hidden className="size-4" />
                                    {t("dismiss")}
                                </Button>
                            </li>
                        );
                    })}
                </ul>
            )}

            <Dialog
                open={target !== null}
                onOpenChange={(open) => {
                    if (!open) closeDialog();
                }}
            >
                <DialogContent size="md">
                    <DialogHeader>
                        <DialogTitle>{t("dismissTitle")}</DialogTitle>
                        <DialogDescription>
                            {target
                                ? t("dismissDescription", {
                                      name: getRequesterName(
                                          target,
                                          t("unknownRequester"),
                                      ),
                                  })
                                : ""}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogBody className="flex flex-col gap-2">
                        <label
                            htmlFor="dismiss-reason"
                            className="font-inter text-13 font-medium text-gray-950"
                        >
                            {t("reasonLabel")}
                        </label>
                        <Textarea
                            id="dismiss-reason"
                            value={reason}
                            onChange={(event) => {
                                setReason(event.target.value);
                                if (reasonError) setReasonError(null);
                            }}
                            placeholder={t("reasonPlaceholder")}
                            maxLength={ATTENDANCE_REASON_MAX_LENGTH}
                            aria-invalid={reasonError ? true : undefined}
                            aria-describedby="dismiss-reason-help"
                            rows={4}
                        />
                        <div
                            id="dismiss-reason-help"
                            className="flex items-center justify-between gap-2 font-inter text-12"
                        >
                            <span className="text-destructive">
                                {reasonError ?? ""}
                            </span>
                            <span className="text-gray-400">
                                {t("reasonCounter", { count: reason.length })}
                            </span>
                        </div>
                    </DialogBody>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeDialog}
                            disabled={isPending}
                        >
                            {t("cancel")}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => void handleConfirm()}
                            isLoading={isPending}
                            loadingText={t("dismissing")}
                        >
                            <CheckCircle2 aria-hidden className="size-4" />
                            {t("confirmDismiss")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </section>
    );
}
