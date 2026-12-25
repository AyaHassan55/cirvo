"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createWorkspace } from "../api/workspaces";
import type { CreateWorkspaceInput, WorkspaceResource } from "../types";
import {
    getWorkspaceErrorMessage,
    WorkspaceRequestError,
} from "../utils/workspaces";
import { roomsKeys } from "./queryKeys";

export function useCreateWorkspace(organizationId: string) {
    const t = useTranslations("dashboardAdminRooms.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: roomsKeys.createWorkspace(organizationId),
        mutationFn: async (
            input: CreateWorkspaceInput,
        ): Promise<WorkspaceResource> => {
            const result = await createWorkspace(input);
            if (!result.success) {
                throw new WorkspaceRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: roomsKeys.workspaceLists(organizationId),
            });
            toast.success(t("workspaceCreated"));
        },
        onError: (error) => {
            toast.error(
                getWorkspaceErrorMessage(
                    error,
                    t,
                    "workspaceCreateFailed",
                ),
            );
        },
    });

    return {
        createWorkspace: mutation.mutateAsync,
        isPending: mutation.isPending,
        reset: mutation.reset,
    };
}
