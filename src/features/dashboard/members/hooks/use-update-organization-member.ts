"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { updateOrganizationMember } from "../api/members";
import type { UpdateMemberInput } from "../types";
import { getMembersErrorMessage, MembersRequestError } from "../utils/members";
import { membersKeys } from "./queryKeys";

export function useUpdateOrganizationMember(membershipId: string) {
    const t = useTranslations("dashboard.members.feedback");
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationKey: membersKeys.update(membershipId),
        mutationFn: async (input: UpdateMemberInput) => {
            const result = await updateOrganizationMember(membershipId, input);
            if (!result.success) {
                throw new MembersRequestError(result.error);
            }
            return result.data;
        },
        onSuccess: (member) => {
            queryClient.setQueryData(membersKeys.detail(membershipId), member);
            void queryClient.invalidateQueries({ queryKey: membersKeys.lists() });
            void queryClient.invalidateQueries({ queryKey: membersKeys.mentorship() });
            toast.success(t("updated"));
        },
        onError: (error) => {
            toast.error(getMembersErrorMessage(error, t, "loadFailed"));
        },
    });
    return {
        updateMember: mutation.mutateAsync,
        isPending: mutation.isPending,
        error: mutation.error,
        reset: mutation.reset,
    };
}
