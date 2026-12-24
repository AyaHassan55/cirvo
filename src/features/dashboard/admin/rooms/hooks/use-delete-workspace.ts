"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { deleteWorkspace } from "../api/workspaces";
import type { WorkspaceListResult } from "../types";
import {
    getWorkspaceErrorMessage,
    WorkspaceRequestError,
} from "../utils/workspaces";
import { roomsKeys } from "./queryKeys";

export function useDeleteWorkspace(
    organizationId: string,
    workspaceId: string,
) {
    const t = useTranslations("dashboardAdminRooms.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: roomsKeys.deleteWorkspace(organizationId, workspaceId),
        mutationFn: async (): Promise<void> => {
            const result = await deleteWorkspace(workspaceId);
            if (!result.success) {
                throw new WorkspaceRequestError(result.error);
            }
        },
        onSuccess: () => {
            queryClient.setQueriesData<WorkspaceListResult>(
                { queryKey: roomsKeys.workspaceLists(organizationId) },
                (current) => {
                    if (!current) return current;
                    const items = current.items.filter(
                        (item) => item.id !== workspaceId,
                    );
                    const removed = current.items.length - items.length;
                    return {
                        ...current,
                        items,
                        meta: {
                            ...current.meta,
                            total: Math.max(
                                0,
                                current.meta.total - removed,
                            ),
                        },
                    };
                },
            );
            queryClient.removeQueries({
                queryKey: roomsKeys.workspaceDetail(
                    organizationId,
                    workspaceId,
                ),
            });
            void queryClient.invalidateQueries({
                queryKey: roomsKeys.workspaceLists(organizationId),
            });
            void queryClient.invalidateQueries({
                queryKey: roomsKeys.workspaceDetails(organizationId),
            });
            toast.success(t("workspaceDeleted"));
        },
        onError: (error) => {
            toast.error(
                getWorkspaceErrorMessage(
                    error,
                    t,
                    "workspaceDeleteFailed",
                ),
            );
        },
    });

    return {
        deleteWorkspace: mutation.mutateAsync,
        isPending: mutation.isPending,
        reset: mutation.reset,
    };
}
