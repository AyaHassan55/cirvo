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
import { Textarea } from "@/components/ui/textarea";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import {
    usePlatformSitePage,
    useUpdatePlatformSitePage,
} from "@/features/platform-admin/hooks/use-platform-site-pages";
import type { PlatformSitePageSummary } from "@/features/platform-admin/types";

interface SitePageDialogProps {
    page: PlatformSitePageSummary | null;
    onClose: () => void;
}

function asLocale(value: string | undefined): "en" | "ar" {
    return value === "ar" ? "ar" : "en";
}

/** Dialog that loads one website page and saves its replaced text blocks. */
export function SitePageDialog({ page, onClose }: SitePageDialogProps) {
    if (!page) return null;

    return (
        <SitePageDialogInner
            key={`${page.page}:${page.locale}`}
            page={page}
            onClose={onClose}
        />
    );
}

function SitePageDialogInner({
    page,
    onClose,
}: {
    page: PlatformSitePageSummary;
    onClose: () => void;
}) {
    const t = useTranslations("dashboardPlatformAdmin");
    const locale = asLocale(page.locale);

    const pageQuery = usePlatformSitePage(page.page, locale);
    const updatePage = useUpdatePlatformSitePage();

    const handleOpenChange = (open: boolean) => {
        if (!open && updatePage.isPending) return;
        if (!open) onClose();
    };

    return (
        <Dialog open onOpenChange={handleOpenChange}>
            <DialogContent size="lg">
                {pageQuery.isPending ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>
                                {t("settings.editTitle", {
                                    page: page.page,
                                    locale: t(`settings.languages.${locale}`),
                                })}
                            </DialogTitle>
                            <DialogDescription>
                                {t("settings.editDescription")}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogBody className="flex flex-col gap-3">
                            <p
                                role="status"
                                className="py-6 text-center text-13 text-gray-400"
                            >
                                {t("settings.loadingPage")}
                            </p>
                        </DialogBody>
                    </>
                ) : pageQuery.isError ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>
                                {t("settings.editTitle", {
                                    page: page.page,
                                    locale: t(`settings.languages.${locale}`),
                                })}
                            </DialogTitle>
                            <DialogDescription>
                                {t("settings.editDescription")}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogBody className="flex flex-col gap-3">
                            <DashboardErrorState
                                title={t("settings.loadPageFailed")}
                                message={
                                    pageQuery.error.message ||
                                    t("settings.loadPageFailed")
                                }
                                retryLabel={t("common.retry")}
                                retryingLabel={t("common.retrying")}
                                isRetrying={pageQuery.isFetching}
                                onRetry={() => {
                                    void pageQuery.refetch();
                                }}
                            />
                        </DialogBody>
                    </>
                ) : (
                    <SitePageEditor
                        page={page.page}
                        locale={locale}
                        initialContent={pageQuery.data.content.join("\n")}
                        updatePage={updatePage}
                        onClose={onClose}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function SitePageEditor({
    page,
    locale,
    initialContent,
    updatePage,
    onClose,
}: {
    page: string;
    locale: "en" | "ar";
    initialContent: string;
    updatePage: ReturnType<typeof useUpdatePlatformSitePage>;
    onClose: () => void;
}) {
    const t = useTranslations("dashboardPlatformAdmin");
    const [content, setContent] = useState(initialContent);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const blocks = content
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);

        try {
            await updatePage.mutateAsync({ page, locale, content: blocks });
            onClose();
        } catch {
            // Error toast is shown by the mutation hook.
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
            <DialogHeader>
                <DialogTitle>
                    {t("settings.editTitle", {
                        page,
                        locale: t(`settings.languages.${locale}`),
                    })}
                </DialogTitle>
                <DialogDescription>
                    {t("settings.editDescription")}
                </DialogDescription>
            </DialogHeader>
            <DialogBody className="flex flex-col gap-3">
                <label className="flex flex-col gap-1.5">
                    <span className="text-13 font-medium text-gray-700">
                        {t("settings.content")}
                    </span>
                    <Textarea
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                        rows={12}
                        className="font-mono"
                    />
                    <span className="text-12 text-gray-400">
                        {t("settings.contentHint")}
                    </span>
                </label>
            </DialogBody>
            <DialogFooter>
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={updatePage.isPending}
                >
                    {t("common.cancel")}
                </Button>
                <Button
                    type="submit"
                    variant="gradient"
                    className="text-white"
                    isLoading={updatePage.isPending}
                    loadingText={t("common.saving")}
                >
                    {t("common.save")}
                </Button>
            </DialogFooter>
        </form>
    );
}
