"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { updateRoom } from "../api/rooms";
import type { RoomResource, UpdateRoomInput } from "../types";
import {
    getWorkspaceErrorMessage,
    WorkspaceRequestError,
} from "../utils/workspaces";
import { roomsKeys } from "./queryKeys";

export function useUpdateRoom(
    organizationId: string,
    workspaceId: string,
    roomId: string,
) {
    const t = useTranslations("dashboardAdminRooms.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: roomsKeys.updateRoom(
            organizationId,
            workspaceId,
            roomId,
        ),
        mutationFn: async (
            input: UpdateRoomInput,
        ): Promise<RoomResource> => {
            const result = await updateRoom(workspaceId, roomId, input);
            if (!result.success) {
                throw new WorkspaceRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: roomsKeys.workspaceDetail(
                    organizationId,
                    workspaceId,
                ),
            });
            toast.success(t("roomUpdated"));
        },
        onError: (error) => {
            toast.error(
                getWorkspaceErrorMessage(error, t, "roomUpdateFailed"),
            );
        },
    });

    return {
        updateRoom: mutation.mutateAsync,
        isPending: mutation.isPending,
        reset: mutation.reset,
    };
}
