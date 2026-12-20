
"use client";

import { useState } from "react";
import { RotateCcw, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";

import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { VirtualOfficeScene } from "./virtual-office-scene";
import { CreateAccessLinkDialog } from "./create-access-link-dialog";

export function VirtualOfficePage() {
    const t = useTranslations("dashboardCommon.virtualOffice");

    const [dialogOpen, setDialogOpen] = useState(false);
    const [resetKey, setResetKey] = useState(0);

    return (
        <>
            <div className="space-y-5 sm:space-y-6">
                <DashboardPageHeader
                    title={t("title")}
                    description={t("description")}
                    actions={
                        <>
                            <button
                                type="button"
                                onClick={() => setResetKey((current) => current + 1)}
                                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 sm:h-10 sm:px-4 sm:text-sm"
                            >
                                <RotateCcw size={15} />
                                {t("resetView")}
                            </button>

                            <button
                                type="button"
                                onClick={() => setDialogOpen(true)}
                                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary-500 px-3 text-xs font-semibold text-white transition-colors hover:bg-primary-600 sm:h-10 sm:px-4 sm:text-sm"
                            >
                                <UserPlus size={15} />
                                {t("invite")}
                            </button>
                        </>
                    }
                />

                <VirtualOfficeScene resetKey={resetKey} />
            </div>

            <CreateAccessLinkDialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
            />
        </>
    );
}