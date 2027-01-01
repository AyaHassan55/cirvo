"use client";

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
import { useResetPlatformSitePage } from "@/features/platform-admin/hooks/use-platform-site-pages";
import type { PlatformSitePageSummary } from "@/features/platform-admin/types";

interface ResetSitePageDialogProps {
    page: PlatformSitePageSummary | null;
    onClose: () => void;
}

/** Confirmation dialog that resets a single site page to its default text. */
export function ResetSitePageDialog({
    page,
    onClose,
}: ResetSitePageDialogProps) {
    const t = useTranslations("dashboardPlatformAdmin");
    const resetPage = useResetPlatformSitePage();

    const handleOpenChange = (open: boolean) => {
        if (!open && resetPage.isPending) return;
        if (!open) onClose();
    };

    const handleReset = () => {
        if (!page) return;
        resetPage.mutate(
            {
                page: page.page,
                locale: page.locale === "ar" ? "ar" : "en",
            },
            {
                onSuccess: () => onClose(),
            },
        );
    };

    return (
        <Dialog open={Boolean(page)} onOpenChange={handleOpenChange}>
            <DialogContent size="sm">
                <DialogHeader>
                    <DialogTitle>{t("settings.resetTitle")}</DialogTitle>
                    <DialogDescription>
                        {t("settings.resetDescription", {
                            page: page?.page ?? "",
                            locale:
                                page?.locale === "ar"
                                    ? t("settings.languages.ar")
                                    : t("settings.languages.en"),
                        })}
                    </DialogDescription>
                </DialogHeader>
                <DialogBody className="py-2" />
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleOpenChange(false)}
                        disabled={resetPage.isPending}
                    >
                        {t("common.cancel")}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={handleReset}
                        isLoading={resetPage.isPending}
                        loadingText={t("settings.resetting")}
                    >
                        {t("settings.confirmReset")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
