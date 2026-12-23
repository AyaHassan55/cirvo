"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createMember } from "../api/members";
import type { CreateMemberInput, Member } from "../types";
import {
    getMembersErrorMessage,
    MembersRequestError,
} from "../utils/members";
import { membersKeys } from "./queryKeys";

/**
 * Creates a member through the server action, invalidates every cached members
 * list query, and shows Sonner feedback. Validation errors remain available
 * on the thrown error so the dialog can map them to individual fields.
 */
export function useCreateMember() {
    const t = useTranslations("dashboard.members.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: membersKeys.create(),
        mutationFn: async (input: CreateMemberInput): Promise<Member> => {
            const result = await createMember(input);

            if (!result.success) {
                throw new MembersRequestError(result.error);
            }

            return result.data;
        },
        onSuccess: (member) => {
            void queryClient.invalidateQueries({
                queryKey: membersKeys.all,
            });
            toast.success(
                t("created", {
                    name: member.user.name,
                }),
            );
        },
        onError: (error) => {
            toast.error(
                getMembersErrorMessage(error, t, "createFailed"),
            );
        },
    });

    return {
        createMember: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}
