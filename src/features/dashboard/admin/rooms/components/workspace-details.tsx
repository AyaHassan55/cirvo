"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import type { RoomResource, WorkspaceResource } from "../types";
import { RoomsGrid } from "./rooms-grid";
import { WorkspaceMapPreview } from "./workspace-map-preview";

interface WorkspaceDetailsProps {
    workspace: WorkspaceResource;
    isAdmin: boolean;
    onEditWorkspace: () => void;
    onDeleteWorkspace: () => void;
    onNewRoom: () => void;
    onGoToRoom: (room: RoomResource) => void;
    onAccessRules: (room: RoomResource) => void;
    onDeleteRoom: (room: RoomResource) => void;
}

export function WorkspaceDetails({
    workspace,
    isAdmin,
    onEditWorkspace,
    onDeleteWorkspace,
    onNewRoom,
    onGoToRoom,
    onAccessRules,
    onDeleteRoom,
}: WorkspaceDetailsProps) {
    const t = useTranslations("dashboardAdminRooms");

    return (
        <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-4 rounded-[14px] border border-dashboard-members-border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-1">
                        <h2 className="font-inter text-18 leading-6 font-semibold text-gray-950">
                            {workspace.name}
                        </h2>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-inter text-13 leading-5 text-gray-400">
                            <span>
                                {t("workspaces.meta.mapSize", {
                                    width: workspace.map.width,
                                    height: workspace.map.height,
                                })}
                            </span>
                            <span>
                                {t("workspaces.meta.theme", {
                                    theme: workspace.map.theme,
                                })}
                            </span>
                            <span>
                                {t("workspaces.meta.rooms", {
                                    count: workspace.rooms.length,
                                })}
                            </span>
                        </div>
                    </div>

                    {isAdmin ? (
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={onEditWorkspace}
                            >
                                <Pencil aria-hidden className="size-4" />
                                {t("workspaces.edit")}
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={onDeleteWorkspace}
                            >
                                <Trash2 aria-hidden className="size-4" />
                                {t("workspaces.delete")}
                            </Button>
                        </div>
                    ) : null}
                </div>

                <WorkspaceMapPreview
                    map={workspace.map}
                    rooms={workspace.rooms}
                    label={t("workspaces.map.previewLabel", {
                        name: workspace.name,
                    })}
                    spawnLabel={t("workspaces.map.spawnLabel")}
                />

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-inter text-13 leading-5 text-gray-400">
                    <span>
                        {t("workspaces.map.obstacles", {
                            count: workspace.map.obstacles.length,
                        })}
                    </span>
                    <span>
                        {t("workspaces.map.furniture", {
                            count: workspace.map.furniture.length,
                        })}
                    </span>
                </div>
            </section>

            <section className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-1">
                        <h2 className="font-inter text-18 leading-6 font-semibold text-gray-950">
                            {t("rooms.sectionTitle")}
                        </h2>
                        <p className="font-inter text-14 leading-5 text-gray-400">
                            {t("rooms.sectionSubtitle", {
                                workspace: workspace.name,
                            })}
                        </p>
                    </div>

                    {isAdmin ? (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onNewRoom}
                        >
                            <Plus aria-hidden className="size-4" />
                            {t("newRoom")}
                        </Button>
                    ) : null}
                </div>

                {workspace.rooms.length === 0 ? (
                    <div
                        role="status"
                        className="flex flex-col items-center justify-center gap-3 rounded-[14px] border border-dashed border-dashboard-members-border bg-card px-4 py-10 text-center"
                    >
                        <p className="font-inter text-16 leading-5.5 font-semibold text-gray-950">
                            {t("rooms.emptyTitle")}
                        </p>
                        <p className="max-w-md font-inter text-14 leading-5 text-gray-400">
                            {t("rooms.emptyDescription")}
                        </p>
                        {isAdmin ? (
                            <Button
                                type="button"
                                variant="gradient"
                                className="text-white"
                                onClick={onNewRoom}
                            >
                                <Plus aria-hidden className="size-4" />
                                {t("newRoom")}
                            </Button>
                        ) : null}
                    </div>
                ) : (
                    <RoomsGrid
                        rooms={workspace.rooms}
                        isAdmin={isAdmin}
                        onGoToRoom={onGoToRoom}
                        onAccessRules={onAccessRules}
                        onDeleteRoom={onDeleteRoom}
                    />
                )}
            </section>
        </div>
    );
}
