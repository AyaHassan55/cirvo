"use client";

import { useState } from "react";
import { RotateCcw, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";

import { useVirtualOffice } from "../hooks/use-virtual-office";
import { CreateAccessLinkDialog } from "./create-access-link-dialog";
import { OfficeSceneSkeleton } from "./office-scene-skeleton";
import { VirtualOfficeScene } from "./virtual-office-scene";

interface VirtualOfficePageProps {
    kind?: "member" | "guest";
    workspaceId?: string | null;
    roomId?: string | null;
}

export function VirtualOfficePage({
    kind = "member",
    workspaceId = null,
    roomId = null,
}: VirtualOfficePageProps) {
    return (
        <VirtualOfficePageInner
            key={`${kind}:${workspaceId ?? ""}:${roomId ?? ""}`}
            kind={kind}
            workspaceId={workspaceId}
            roomId={roomId}
        />
    );
}

function VirtualOfficePageInner({
    kind,
    workspaceId,
    roomId,
}: Required<VirtualOfficePageProps>) {
    const t = useTranslations("dashboardCommon.virtualOffice");
    const controller = useVirtualOffice({ kind, workspaceId, roomId });
    const [dialogOpen, setDialogOpen] = useState(false);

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
                                onClick={controller.resetView}
                                disabled={controller.bootstrap.isPending}
                                className="h-10 rounded-lg px-4 font-pjs text-14 font-medium"
                            >
                                <RotateCcw aria-hidden className="size-4" />
                                {t("resetView")}
                            </Button>

                            {kind === "member" ? (
                                <Button
                                    type="button"
                                    variant="gradient"
                                    onClick={() => setDialogOpen(true)}
                                    disabled={controller.bootstrap.isPending}
                                    className="h-10 rounded-lg px-4 font-pjs text-14 font-semibold text-white"
                                >
                                    <UserPlus
                                        aria-hidden
                                        className="size-4"
                                    />
                                    {t("invite")}
                                </Button>
                            ) : null}
                        </>
                    }
                />

                {controller.bootstrap.isPending ? (
                    <OfficeSceneSkeleton
                        label={t("connection.phases.loading")}
                    />
                ) : (
                    <VirtualOfficeScene controller={controller} />
                )}
            </div>

            {kind === "member" ? (
                <CreateAccessLinkDialog
                    open={dialogOpen}
                    onClose={() => setDialogOpen(false)}
                />
            ) : null}
        </>
    );
}
