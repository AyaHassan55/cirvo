"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createRoom } from "../api/rooms";
import type { CreateRoomInput, RoomResource } from "../types";
import {
    getWorkspaceErrorMessage,
    WorkspaceRequestError,
} from "../utils/workspaces";
import { roomsKeys } from "./queryKeys";

export function useCreateRoom(
    organizationId: string,
    workspaceId: string,
) {
    const t = useTranslations("dashboardAdminRooms.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: roomsKeys.createRoom(organizationId, workspaceId),
        mutationFn: async (
            input: CreateRoomInput,
        ): Promise<RoomResource> => {
            const result = await createRoom(workspaceId, input);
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
            toast.success(t("roomCreated"));
        },
        onError: (error) => {
            toast.error(
                getWorkspaceErrorMessage(error, t, "roomCreateFailed"),
            );
        },
    });

    return {
        createRoom: mutation.mutateAsync,
        isPending: mutation.isPending,
        reset: mutation.reset,
    };
}
