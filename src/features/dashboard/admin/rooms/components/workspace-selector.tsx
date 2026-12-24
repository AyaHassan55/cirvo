"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";
import { cn } from "@/lib/utils";

import type {
    WorkspacePaginationMeta,
    WorkspaceResource,
} from "../types";

interface WorkspaceSelectorProps {
    workspaces: WorkspaceResource[];
    activeWorkspaceId: string | null;
    onSelect: (workspaceId: string) => void;
    meta: WorkspacePaginationMeta | null;
    page: number;
    onPageChange: (page: number) => void;
    loading?: boolean;
}

export function WorkspaceSelector({
    workspaces,
    activeWorkspaceId,
    onSelect,
    meta,
    page,
    onPageChange,
    loading = false,
}: WorkspaceSelectorProps) {
    const t = useTranslations("dashboardAdminRooms.workspaces");

    const currentPage = meta?.currentPage ?? page;
    const lastPage = meta?.lastPage ?? 1;
    const canGoPrevious = currentPage > 1;
    const canGoNext = currentPage < lastPage;

    return (
        <section
            aria-label={t("selectLabel")}
            aria-busy={loading || undefined}
            className={cn(
                "flex flex-col gap-3 rounded-[14px] border border-dashboard-members-border bg-card p-5",
                loading && "opacity-70 transition-opacity",
            )}
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <h2 className="font-inter text-16 leading-5.5 font-semibold text-gray-950">
                        {t("title")}
                    </h2>
                    <p className="font-inter text-14 leading-5 text-gray-400">
                        {t("subtitle")}
                    </p>
                </div>

                {meta && meta.total > 0 ? (
                    <p className="font-inter text-12 leading-4 text-gray-400">
                        {t("pagination.summary", {
                            from: meta.from ?? 0,
                            to: meta.to ?? 0,
                            total: meta.total,
                        })}
                    </p>
                ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
                {workspaces.map((workspace) => {
                    const isActive = workspace.id === activeWorkspaceId;
                    return (
                        <button
                            key={workspace.id}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => onSelect(workspace.id)}
                            className={cn(
                                "inline-flex min-w-0 items-center gap-2 rounded-[12px] border px-4 py-2.5 text-start font-inter text-14 leading-5 font-medium transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
                                isActive
                                    ? "border-[#2F8BFF] bg-[#EDF4FF] text-[#1E63C8]"
                                    : "border-dashboard-members-border bg-card text-gray-950 hover:bg-muted/50",
                            )}
                        >
                            <span className="truncate">{workspace.name}</span>
                            {workspace.rooms.length > 0 ? (
                                <span className="shrink-0 rounded-full bg-card/70 px-2 py-0.5 font-inter text-11 leading-4 text-gray-400">
                                    {workspace.rooms.length}
                                </span>
                            ) : null}
                        </button>
                    );
                })}

                {loading ? (
                    <>
                        <Skeleton className="h-11 w-28 rounded-[12px]" />
                        <Skeleton className="h-11 w-28 rounded-[12px]" />
                    </>
                ) : null}
            </div>

            {lastPage > 1 ? (
                <div className="flex items-center justify-end gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!canGoPrevious || loading}
                        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                    >
                        <ChevronLeft
                            aria-hidden
                            className="size-4 rtl:-scale-x-100"
                        />
                        {t("pagination.previous")}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!canGoNext || loading}
                        onClick={() => onPageChange(currentPage + 1)}
                    >
                        {t("pagination.next")}
                        <ChevronRight
                            aria-hidden
                            className="size-4 rtl:-scale-x-100"
                        />
                    </Button>
                </div>
            ) : null}
        </section>
    );
}
