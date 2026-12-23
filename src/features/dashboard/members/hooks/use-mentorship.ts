"use client";

import { useQuery } from "@tanstack/react-query";

import { getMentorship } from "../api/members";
import { MembersRequestError } from "../utils/members";
import { membersKeys } from "./queryKeys";

export function useMentorship() {
    return useQuery({
        queryKey: membersKeys.mentorship(),
        queryFn: async () => {
            const result = await getMentorship();
            if (!result.success) {
                throw new MembersRequestError(result.error);
            }
            return result.data;
        },
        retry: false,
        staleTime: 30_000,
    });
}
