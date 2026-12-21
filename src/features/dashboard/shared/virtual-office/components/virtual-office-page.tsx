"use client";

import { useState } from "react";
import { RotateCcw, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";

import { CreateAccessLinkDialog } from "./create-access-link-dialog";
import { VirtualOfficeScene } from "./virtual-office-scene";

export function VirtualOfficePage() {
    const t = useTranslations("dashboardCommon.virtualOffice");

    const [dialogOpen, setDialogOpen] = useState(false);
    const [resetKey, setResetKey] = useState(0);

    return (
        <>
            <div className="flex flex-col gap-5 sm:gap-6">
                <DashboardPageHeader
                    title={t("title")}
                    description={t("description")}
                    actions={
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() =>
                                    setResetKey((current) => current + 1)
                                }
                                className="h-10 rounded-lg px-4 font-pjs text-14 font-medium"
                            >
                                <RotateCcw aria-hidden className="size-4" />
                                {t("resetView")}
                            </Button>

                            <Button
                                type="button"
                                variant="gradient"
                                onClick={() => setDialogOpen(true)}
                                className="h-10 rounded-lg px-4 font-pjs text-14 font-semibold text-white"
                            >
                                <UserPlus aria-hidden className="size-4" />
                                {t("invite")}
                            </Button>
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
