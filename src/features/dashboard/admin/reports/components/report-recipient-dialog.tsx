"use client";

import { useState, type FormEvent } from "react";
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
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

import {
    useCreateReportRecipient,
    useUpdateReportRecipient,
} from "../hooks/use-report-recipients";
import {
    REPORT_EMAIL_MAX_LENGTH,
    reportRecipientPayloadSchema,
} from "../schemas/reports.schema";
import type { ReportRecipient } from "../types";
import { ReportsRequestError } from "../utils/reports";

interface ReportRecipientDialogProps {
    organizationId: string;
    recipient: ReportRecipient | null;
    onClose: () => void;
}

export function ReportRecipientDialog({
    organizationId,
    recipient,
    onClose,
}: ReportRecipientDialogProps) {
    const t = useTranslations("dashboardAdminReports.recipients.dialog");
    const createMutation = useCreateReportRecipient(organizationId);
    const updateMutation = useUpdateReportRecipient(organizationId);
    const isPending = createMutation.isPending || updateMutation.isPending;
    const isEdit = recipient !== null;

    const [email, setEmail] = useState(recipient?.email ?? "");
    const [dailySummary, setDailySummary] = useState(
        recipient?.dailySummary ?? true,
    );
    const [weeklySummary, setWeeklySummary] = useState(
        recipient?.weeklySummary ?? true,
    );
    const [alerts, setAlerts] = useState(recipient?.alerts ?? true);
    const [emailError, setEmailError] = useState<string | null>(null);

    const close = () => {
        if (!isPending) onClose();
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isPending) return;

        const parsed = reportRecipientPayloadSchema.safeParse({
            email: email.trim(),
            dailySummary,
            weeklySummary,
            alerts,
        });

        if (!parsed.success) {
            const trimmed = email.trim();
            if (!trimmed) {
                setEmailError(t("emailRequired"));
            } else if (trimmed.length > REPORT_EMAIL_MAX_LENGTH) {
                setEmailError(t("emailTooLong"));
            } else {
                setEmailError(t("emailInvalid"));
            }
            return;
        }

        setEmailError(null);
        try {
            if (recipient) {
                await updateMutation.updateReportRecipient({
                    recipientId: recipient.id,
                    input: parsed.data,
                });
            } else {
                await createMutation.createReportRecipient(parsed.data);
            }
            onClose();
        } catch (error) {
            if (
                error instanceof ReportsRequestError &&
                error.errors?.email?.length
            ) {
                setEmailError(t("emailInvalid"));
            }
            // Form state stays intact for a retry; hook toast explains the error.
        }
    };

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) close();
            }}
        >
            <DialogContent size="md">
                <form
                    onSubmit={(event) => void handleSubmit(event)}
                    className="flex min-h-0 flex-1 flex-col"
                    noValidate
                >
                    <DialogHeader>
                        <DialogTitle>
                            {isEdit ? t("editTitle") : t("createTitle")}
                        </DialogTitle>
                        <DialogDescription>
                            {isEdit
                                ? t("editDescription")
                                : t("createDescription")}
                        </DialogDescription>
                    </DialogHeader>

                    <DialogBody className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="report-recipient-email"
                                className="font-inter text-13 font-medium leading-5 text-gray-950"
                            >
                                {t("email")}
                            </label>
                            <Input
                                id="report-recipient-email"
                                type="email"
                                value={email}
                                onChange={(event) => {
                                    setEmail(event.target.value);
                                    if (emailError) setEmailError(null);
                                }}
                                placeholder={t("emailPlaceholder")}
                                maxLength={REPORT_EMAIL_MAX_LENGTH}
                                disabled={isPending}
                                aria-invalid={emailError ? true : undefined}
                                aria-describedby={
                                    emailError
                                        ? "report-recipient-email-error"
                                        : undefined
                                }
                                className="h-10 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950"
                            />
                            {emailError ? (
                                <p
                                    id="report-recipient-email-error"
                                    className="font-inter text-12 leading-4 text-destructive"
                                >
                                    {emailError}
                                </p>
                            ) : null}
                        </div>

                        <div className="flex flex-col gap-3">
                            <p className="font-inter text-13 font-medium leading-5 text-gray-950">
                                {t("permissions")}
                            </p>

                            <div className="flex items-center justify-between gap-3 rounded-[10px] border border-gray-200 px-3 py-2.5">
                                <span className="font-inter text-14 text-gray-950">
                                    {t("dailyLabel")}
                                </span>
                                <Switch
                                    checked={dailySummary}
                                    onCheckedChange={setDailySummary}
                                    disabled={isPending}
                                    aria-label={t("dailyLabel")}
                                />
                            </div>

                            <div className="flex items-center justify-between gap-3 rounded-[10px] border border-gray-200 px-3 py-2.5">
                                <span className="font-inter text-14 text-gray-950">
                                    {t("weeklyLabel")}
                                </span>
                                <Switch
                                    checked={weeklySummary}
                                    onCheckedChange={setWeeklySummary}
                                    disabled={isPending}
                                    aria-label={t("weeklyLabel")}
                                />
                            </div>

                            <div className="flex items-center justify-between gap-3 rounded-[10px] border border-gray-200 px-3 py-2.5">
                                <span className="font-inter text-14 text-gray-950">
                                    {t("alertsLabel")}
                                </span>
                                <Switch
                                    checked={alerts}
                                    onCheckedChange={setAlerts}
                                    disabled={isPending}
                                    aria-label={t("alertsLabel")}
                                />
                            </div>
                        </div>
                    </DialogBody>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={close}
                            disabled={isPending}
                        >
                            {t("cancel")}
                        </Button>
                        <Button
                            type="submit"
                            isLoading={isPending}
                            loadingText={t("saving")}
                        >
                            {isEdit ? t("save") : t("create")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
