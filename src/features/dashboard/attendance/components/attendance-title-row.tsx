"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { useTranslations } from "next-intl";

import { CsvExportDialog } from "@/components/shared/csv-export";

import { useExportAttendanceCsv } from "../hooks/use-review-and-cleanup";

export function AttendanceTitleRow() {
    const t = useTranslations("dashboard");
    const tAttendance = useTranslations("dashboardAttendance");
    const { exportAttendanceCsv, isPending } = useExportAttendanceCsv();

    const [open, setOpen] = useState(false);
    const [csv, setCsv] = useState("");
    const [copyStatus, setCopyStatus] = useState("");

    const handleOpen = async () => {
        if (isPending) return;
        try {
            const result = await exportAttendanceCsv({});
            setCsv(result);
            setCopyStatus("");
            setOpen(true);
        } catch {
            // Toast feedback is handled by the mutation hook.
        }
    };

    const closeDialog = () => setOpen(false);

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-3">
                <h1 className="text-32 font-bold leading-9.5 text-gray-950">
                    {t("attendance.page.title")}
                </h1>
                <p className="text-16 leading-5.5 text-gray-400">
                    {t("attendance.page.subtitle")}
                </p>
            </div>

            <button
                type="button"
                onClick={() => void handleOpen()}
                disabled={isPending}
                aria-busy={isPending || undefined}
                className="flex h-10 shrink-0 items-center gap-2 self-start rounded-lg border border-gray-300 px-4 text-14 font-semibold text-gray-400 transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
                <Download aria-hidden className="h-6 w-6 text-gray-300" />
                {isPending
                    ? tAttendance("titleRow.exporting")
                    : t("attendance.page.exportCv")}
            </button>

            <CsvExportDialog
                open={open}
                onClose={closeDialog}
                csv={csv}
                status={copyStatus}
                onCopied={() => setCopyStatus(t("attendance.csv.copied"))}
                onCopyError={() => setCopyStatus(t("attendance.csv.copyFailed"))}
                labels={{
                    title: t("attendance.csv.title"),
                    subtitle: t("attendance.csv.subtitle"),
                    close: t("attendance.csv.close"),
                    copy: t("attendance.csv.copy"),
                    previewLabel: t("attendance.csv.preview"),
                    success: t("attendance.csv.copied"),
                    error: t("attendance.csv.copyFailed"),
                    scrollUpLabel: t("attendance.csv.scrollUp"),
                    scrollDownLabel: t("attendance.csv.scrollDown"),
                    closeLabel: t("attendance.csv.closeLabel"),
                }}
            />
        </div>
    );
}
