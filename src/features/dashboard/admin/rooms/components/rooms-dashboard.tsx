"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { useRouter } from "@/i18n/navigation";

import { useWorkspace } from "../hooks/use-workspace";
import { useWorkspaces } from "../hooks/use-workspaces";
import type { RoomResource, WorkspaceResource } from "../types";
import { getWorkspaceErrorMessage } from "../utils/workspaces";
import {
    DeleteRoomDialog,
    DeleteWorkspaceDialog,
} from "./delete-confirm-dialog";
import { NewRoomButton } from "./new-room-button";
import { RoomDialog } from "./room-dialog";
import { RoomsErrorState } from "./rooms-error-state";
import {
    OfficeDetailsSkeleton,
    RoomsPageSkeleton,
} from "./rooms-skeletons";
import { WorkspaceDetails } from "./workspace-details";
import { WorkspaceDialog } from "./workspace-dialog";
import { WorkspaceSelector } from "./workspace-selector";

interface RoomsDashboardProps {
    organizationId: string | null;
    isAdmin: boolean;
}

type DeleteTarget =
    | { type: "workspace"; workspace: WorkspaceResource }
    | { type: "room"; workspaceId: string; room: RoomResource };

export function RoomsDashboard({
    organizationId,
    isAdmin,
}: RoomsDashboardProps) {
    const t = useTranslations("dashboardAdminRooms");
    const tFeedback = useTranslations("dashboardAdminRooms.feedback");
    const router = useRouter();

    const [page, setPage] = useState(1);
    const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<
        string | null
    >(null);
    const [workspaceDialog, setWorkspaceDialog] = useState<{
        workspace: WorkspaceResource | null;
    } | null>(null);
    const [roomDialog, setRoomDialog] = useState<{
        room: RoomResource | null;
        readOnly: boolean;
    } | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(
        null,
    );

    const stableOrganizationId = organizationId ?? "";

    const workspacesQuery = useWorkspaces(stableOrganizationId, page);
    const workspaces = workspacesQuery.data?.items ?? [];
    const activeWorkspaceId = workspaces.some(
        (workspace) => workspace.id === selectedWorkspaceId,
    )
        ? selectedWorkspaceId
        : workspaces[0]?.id ?? null;

    const workspaceQuery = useWorkspace(
        stableOrganizationId,
        activeWorkspaceId,
    );
    const workspace = workspaceQuery.data ?? null;

    const workspacesErrorMessage = workspacesQuery.isError
        ? getWorkspaceErrorMessage(
              workspacesQuery.error,
              tFeedback,
              "loadWorkspacesFailed",
          )
        : null;
    const workspaceErrorMessage = workspaceQuery.isError
        ? getWorkspaceErrorMessage(
              workspaceQuery.error,
              tFeedback,
              "loadWorkspaceFailed",
          )
        : null;

    const openCreateWorkspace = () => {
        setWorkspaceDialog({ workspace: null });
    };

    const openEditWorkspace = (target: WorkspaceResource) => {
        setWorkspaceDialog({ workspace: target });
    };

    const openCreateRoom = () => {
        if (!activeWorkspaceId) return;
        setRoomDialog({ room: null, readOnly: false });
    };

    const openRoomAccess = (target: RoomResource) => {
        setRoomDialog({ room: target, readOnly: !isAdmin });
    };

    const handleGoToRoom = (target: RoomResource) => {
        if (!workspace) return;
        router.push(
            `/admin/office?workspace=${encodeURIComponent(workspace.id)}&room=${encodeURIComponent(target.id)}`,
        );
    };

    const hasOrganization = Boolean(organizationId);

    return (
        <>
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
                actions={
                    isAdmin && hasOrganization ? (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={openCreateWorkspace}
                                className="h-10 rounded-[8px] px-4 font-manrope text-lg font-medium leading-[28px]"
                            >
                                <Plus aria-hidden className="size-4" />
                                {t("workspaces.new")}
                            </Button>
                            <NewRoomButton
                                onClick={openCreateRoom}
                                disabled={!workspace}
                            />
                        </>
                    ) : undefined
                }
            />

            <SectionFadeIn delay={0.05} className="mt-[29px]">
                {!hasOrganization ? (
                    <RoomsErrorState
                        title={t("workspaces.errorTitle")}
                        message={tFeedback("noOrganization")}
                    />
                ) : workspacesQuery.isPending ? (
                    <RoomsPageSkeleton label={t("workspaces.loading")} />
                ) : workspacesQuery.isError && !workspacesQuery.data ? (
                    <RoomsErrorState
                        title={t("workspaces.errorTitle")}
                        message={workspacesErrorMessage ?? tFeedback("loadWorkspacesFailed")}
                        retryLabel={tFeedback("retry")}
                        retryingLabel={tFeedback("retrying")}
                        isRetrying={workspacesQuery.isFetching}
                        onRetry={() => {
                            void workspacesQuery.refetch();
                        }}
                    />
                ) : workspaces.length === 0 ? (
                    <div
                        role="status"
                        className="flex flex-col items-center justify-center gap-3 rounded-[14px] border border-dashed border-dashboard-members-border bg-card px-4 py-12 text-center"
                    >
                        <h2 className="font-inter text-18 leading-6 font-semibold text-gray-950">
                            {t("workspaces.emptyTitle")}
                        </h2>
                        <p className="max-w-md font-inter text-14 leading-5 text-gray-400">
                            {t("workspaces.emptyDescription")}
                        </p>
                        {isAdmin ? (
                            <Button
                                type="button"
                                variant="gradient"
                                onClick={openCreateWorkspace}
                                className="text-white"
                            >
                                <Plus aria-hidden className="size-4" />
                                {t("workspaces.createFirst")}
                            </Button>
                        ) : null}
                    </div>
                ) : (
                    <div className="flex flex-col gap-6">
                        {workspacesQuery.isError &&
                        workspacesQuery.data ? (
                            <div
                                role="alert"
                                className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-destructive/30 bg-destructive/10 px-4 py-3"
                            >
                                <p className="font-inter text-14 leading-5 text-destructive">
                                    {workspacesErrorMessage}
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        void workspacesQuery.refetch();
                                    }}
                                    isLoading={workspacesQuery.isFetching}
                                    loadingText={tFeedback("retrying")}
                                >
                                    {tFeedback("retry")}
                                </Button>
                            </div>
                        ) : null}

                        <WorkspaceSelector
                            workspaces={workspaces}
                            activeWorkspaceId={activeWorkspaceId}
                            onSelect={setSelectedWorkspaceId}
                            meta={workspacesQuery.data?.meta ?? null}
                            page={page}
                            onPageChange={setPage}
                            loading={
                                workspacesQuery.isFetching &&
                                !workspacesQuery.isPending
                            }
                        />

                        {workspaceQuery.isError && workspaceQuery.data ? (
                            <div
                                role="alert"
                                className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-destructive/30 bg-destructive/10 px-4 py-3"
                            >
                                <p className="font-inter text-14 leading-5 text-destructive">
                                    {workspaceErrorMessage}
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        void workspaceQuery.refetch();
                                    }}
                                    isLoading={workspaceQuery.isFetching}
                                    loadingText={tFeedback("retrying")}
                                >
                                    {tFeedback("retry")}
                                </Button>
                            </div>
                        ) : null}

                        {activeWorkspaceId ? (
                            workspaceQuery.isPending ? (
                                <OfficeDetailsSkeleton
                                    label={t("rooms.loading")}
                                />
                            ) : workspaceQuery.isError && !workspace ? (
                                <RoomsErrorState
                                    title={t("rooms.errorTitle")}
                                    message={
                                        workspaceErrorMessage ??
                                        tFeedback("loadWorkspaceFailed")
                                    }
                                    retryLabel={tFeedback("retry")}
                                    retryingLabel={tFeedback("retrying")}
                                    isRetrying={workspaceQuery.isFetching}
                                    onRetry={() => {
                                        void workspaceQuery.refetch();
                                    }}
                                />
                            ) : workspace ? (
                                <WorkspaceDetails
                                    workspace={workspace}
                                    isAdmin={isAdmin}
                                    onEditWorkspace={() =>
                                        openEditWorkspace(workspace)
                                    }
                                    onDeleteWorkspace={() =>
                                        setDeleteTarget({
                                            type: "workspace",
                                            workspace,
                                        })
                                    }
                                    onNewRoom={openCreateRoom}
                                    onGoToRoom={handleGoToRoom}
                                    onAccessRules={openRoomAccess}
                                    onDeleteRoom={(room) =>
                                        setDeleteTarget({
                                            type: "room",
                                            workspaceId: workspace.id,
                                            room,
                                        })
                                    }
                                />
                            ) : null
                        ) : null}
                    </div>
                )}
            </SectionFadeIn>

            {workspaceDialog ? (
                <WorkspaceDialog
                    organizationId={stableOrganizationId}
                    workspace={workspaceDialog.workspace}
                    onClose={() => setWorkspaceDialog(null)}
                    onCreated={(created) => {
                        setPage(1);
                        setSelectedWorkspaceId(created.id);
                    }}
                />
            ) : null}

            {roomDialog && activeWorkspaceId && workspace ? (
                <RoomDialog
                    organizationId={stableOrganizationId}
                    workspaceId={activeWorkspaceId}
                    map={workspace.map}
                    room={roomDialog.room ?? undefined}
                    readOnly={roomDialog.readOnly}
                    onClose={() => setRoomDialog(null)}
                />
            ) : null}

            {deleteTarget?.type === "workspace" ? (
                <DeleteWorkspaceDialog
                    organizationId={stableOrganizationId}
                    workspace={deleteTarget.workspace}
                    onClose={() => setDeleteTarget(null)}
                />
            ) : null}

            {deleteTarget?.type === "room" ? (
                <DeleteRoomDialog
                    organizationId={stableOrganizationId}
                    workspaceId={deleteTarget.workspaceId}
                    room={deleteTarget.room}
                    onClose={() => setDeleteTarget(null)}
                />
            ) : null}
        </>
    );
}
