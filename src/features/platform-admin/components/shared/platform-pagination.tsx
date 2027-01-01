"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { PlatformPaginationMeta } from "@/features/platform-admin/types";

interface PlatformPaginationProps {
    meta: PlatformPaginationMeta | null | undefined;
    onPageChange: (page: number) => void;
    disabled?: boolean;
}

/** Prev/next pagination footer shared by the platform admin tables. */
export function PlatformPagination({
    meta,
    onPageChange,
    disabled = false,
}: PlatformPaginationProps) {
    const t = useTranslations("dashboardPlatformAdmin");

    if (!meta || (meta.total === 0 && meta.lastPage <= 1)) return null;

    const currentPage = Math.max(meta.currentPage, 1);
    const lastPage = Math.max(meta.lastPage, 1);
    const from = meta.from ?? (meta.total === 0 ? 0 : (currentPage - 1) * meta.perPage + 1);
    const to = meta.to ?? Math.min(currentPage * meta.perPage, meta.total);

    return (
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-13 text-gray-400">
                {t("common.showing", { from, to, total: meta.total })}
            </p>
            <div className="flex items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label={t("common.previous")}
                    disabled={disabled || currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                >
                    <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
                </Button>
                <span className="text-13 text-gray-500">
                    {t("common.pageOf", { page: currentPage, lastPage })}
                </span>
                <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label={t("common.next")}
                    disabled={disabled || currentPage >= lastPage}
                    onClick={() => onPageChange(currentPage + 1)}
                >
                    <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
                </Button>
            </div>
        </div>
    );
}
