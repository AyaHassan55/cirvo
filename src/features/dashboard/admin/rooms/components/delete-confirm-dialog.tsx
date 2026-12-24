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

import { useDeleteRoom } from "../hooks/use-delete-room";
import { useDeleteWorkspace } from "../hooks/use-delete-workspace";
import type { RoomResource, WorkspaceResource } from "../types";

interface DeleteConfirmDialogProps {
    title: string;
    description: string;
    cancelLabel: string;
    confirmLabel: string;
    pendingLabel: string;
    isPending: boolean;
    onConfirm: () => Promise<void>;
    onClose: () => void;
}

export function DeleteConfirmDialog({
    title,
    description,
    cancelLabel,
    confirmLabel,
    pendingLabel,
    isPending,
    onConfirm,
    onClose,
}: DeleteConfirmDialogProps) {
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !isPending) {
                    onClose();
                }
            }}
        >
            <DialogContent size="sm">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <DialogBody className="hidden" />
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={isPending}
                    >
                        {cancelLabel}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={() => void onConfirm()}
                        isLoading={isPending}
                        loadingText={pendingLabel}
                    >
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

interface DeleteWorkspaceDialogProps {
    organizationId: string;
    workspace: WorkspaceResource;
    onClose: () => void;
}

export function DeleteWorkspaceDialog({
    organizationId,
    workspace,
    onClose,
}: DeleteWorkspaceDialogProps) {
    const t = useTranslations("dashboardAdminRooms");
    const { deleteWorkspace, isPending } = useDeleteWorkspace(
        organizationId,
        workspace.id,
    );

    const handleConfirm = async () => {
        try {
            await deleteWorkspace();
            onClose();
        } catch {
            // Toast feedback is handled by the mutation hook.
        }
    };

    return (
        <DeleteConfirmDialog
            title={t("workspaces.deleteTitle")}
            description={t("workspaces.deleteDescription", {
                name: workspace.name,
            })}
            cancelLabel={t("workspaceDialog.cancel")}
            confirmLabel={t("workspaces.deleteConfirm")}
            pendingLabel={t("workspaces.deleting")}
            isPending={isPending}
            onConfirm={handleConfirm}
            onClose={onClose}
        />
    );
}

interface DeleteRoomDialogProps {
    organizationId: string;
    workspaceId: string;
    room: RoomResource;
    onClose: () => void;
}

export function DeleteRoomDialog({
    organizationId,
    workspaceId,
    room,
    onClose,
}: DeleteRoomDialogProps) {
    const t = useTranslations("dashboardAdminRooms");
    const { deleteRoom, isPending } = useDeleteRoom(
        organizationId,
        workspaceId,
        room.id,
    );

    const handleConfirm = async () => {
        try {
            await deleteRoom();
            onClose();
        } catch {
            // Toast feedback is handled by the mutation hook.
        }
    };

    return (
        <DeleteConfirmDialog
            title={t("rooms.deleteTitle")}
            description={t("rooms.deleteDescription", { name: room.name })}
            cancelLabel={t("roomDialog.cancel")}
            confirmLabel={t("rooms.deleteConfirm")}
            pendingLabel={t("rooms.deleting")}
            isPending={isPending}
            onConfirm={handleConfirm}
            onClose={onClose}
        />
    );
}
