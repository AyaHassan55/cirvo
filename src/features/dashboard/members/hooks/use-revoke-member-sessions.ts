"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { revokeMemberSessions } from "../api/members";
import type { RevokeMemberSessionsInput } from "../types";
import { getMembersErrorMessage, MembersRequestError } from "../utils/members";
import { membersKeys } from "./queryKeys";

export function useRevokeMemberSessions(membershipId: string) {
    const t = useTranslations("dashboard.members.feedback");
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationKey: membersKeys.revoke(membershipId),
        mutationFn: async (input: RevokeMemberSessionsInput) => {
            const result = await revokeMemberSessions(membershipId, input);
            if (!result.success) {
                throw new MembersRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: (member) => {
            queryClient.setQueryData(membersKeys.detail(membershipId), member);
            void queryClient.invalidateQueries({ queryKey: membersKeys.lists() });
            toast.success(t("sessionsRevoked"));
        },
        onError: (error) => {
            toast.error(getMembersErrorMessage(error, t, "loadFailed"));
        },
    });
    return {
        revokeSessions: mutation.mutateAsync,
        isPending: mutation.isPending,
        error: mutation.error,
        reset: mutation.reset,
    };
}
