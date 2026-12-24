"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { deleteRoom } from "../api/rooms";
import {
    getWorkspaceErrorMessage,
    WorkspaceRequestError,
} from "../utils/workspaces";
import { roomsKeys } from "./queryKeys";

export function useDeleteRoom(
    organizationId: string,
    workspaceId: string,
    roomId: string,
) {
    const t = useTranslations("dashboardAdminRooms.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: roomsKeys.deleteRoom(
            organizationId,
            workspaceId,
            roomId,
        ),
        mutationFn: async (): Promise<void> => {
            const result = await deleteRoom(workspaceId, roomId);
            if (!result.success) {
                throw new WorkspaceRequestError(result.error);
            }
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: roomsKeys.workspaceDetail(
                    organizationId,
                    workspaceId,
                ),
            });
            toast.success(t("roomDeleted"));
        },
        onError: (error) => {
            toast.error(
                getWorkspaceErrorMessage(error, t, "roomDeleteFailed"),
            );
        },
    });

    return {
        deleteRoom: mutation.mutateAsync,
        isPending: mutation.isPending,
        reset: mutation.reset,
    };
}
