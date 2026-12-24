"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { updateWorkspace } from "../api/workspaces";
import type { UpdateWorkspaceInput, WorkspaceResource } from "../types";
import {
    getWorkspaceErrorMessage,
    WorkspaceRequestError,
} from "../utils/workspaces";
import { roomsKeys } from "./queryKeys";

export function useUpdateWorkspace(
    organizationId: string,
    workspaceId: string,
) {
    const t = useTranslations("dashboardAdminRooms.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: roomsKeys.updateWorkspace(organizationId, workspaceId),
        mutationFn: async (
            input: UpdateWorkspaceInput,
        ): Promise<WorkspaceResource> => {
            const result = await updateWorkspace(workspaceId, input);
            if (!result.success) {
                throw new WorkspaceRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: roomsKeys.workspaceLists(organizationId),
            });
            void queryClient.invalidateQueries({
                queryKey: roomsKeys.workspaceDetail(
                    organizationId,
                    workspaceId,
                ),
            });
            toast.success(t("workspaceUpdated"));
        },
        onError: (error) => {
            toast.error(
                getWorkspaceErrorMessage(
                    error,
                    t,
                    "workspaceUpdateFailed",
                ),
            );
        },
    });

    return {
        updateWorkspace: mutation.mutateAsync,
        isPending: mutation.isPending,
        reset: mutation.reset,
    };
}
