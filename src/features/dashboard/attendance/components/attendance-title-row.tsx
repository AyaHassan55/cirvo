"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Download } from "lucide-react";

import { CsvExportDialog } from "@/components/shared/csv-export";

interface AttendanceTitleRowProps {
    /** The CSV payload handed to the export dialog. */
    csv: string;
}

/**
 * Page heading (Figma "Frame 426"): 32px title + 16px subtitle on the left,
 * the secondary "Export CV" button on the right — it opens the shared CSV
 * export dialog (node 360:19469).
 */
export function AttendanceTitleRow({ csv }: AttendanceTitleRowProps) {
    const t = useTranslations("dashboard");
    const [open, setOpen] = useState(false);
    const [copyStatus, setCopyStatus] = useState("");

    const closeDialog = () => setOpen(false);

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-3">
                <h1 className="font-inter text-32 font-bold leading-[38px] text-gray-950">
                    {t("attendance.page.title")}
                </h1>
                <p className="font-inter text-16 leading-[22px] text-gray-400">
                    {t("attendance.page.subtitle")}
                </p>
            </div>

            <button
                type="button"
                onClick={() => {
                    setCopyStatus("");
                    setOpen(true);
                }}
                className="flex h-10 shrink-0 items-center gap-2 self-start rounded-lg border border-[#9fa3ad] px-4 font-pjs text-14 font-semibold text-gray-400 transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 sm:self-auto"
            >
                <Download aria-hidden className="h-6 w-6 text-[#9fa3ad]" />
                {t("attendance.page.exportCv")}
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
