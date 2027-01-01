"use client";

import { useQuery } from "@tanstack/react-query";

import { getMembers } from "@/features/dashboard/members/api/members";
import type { Member } from "@/features/dashboard/members/types";
import { MembersRequestError } from "@/features/dashboard/members/utils/members";

import { messagesKeys } from "./queryKeys";

const MAX_MEMBER_PAGES = 25;

async function loadActiveMembers(): Promise<Member[]> {
    const items: Member[] = [];
    let page = 1;
    let lastPage = 1;

    do {
        const result = await getMembers({ status: "active", page });

        if (!result.success) {
            throw new MembersRequestError(result.error);
        }

        items.push(...result.data.items);
        lastPage = result.data.meta.lastPage;
        page += 1;
    } while (page <= lastPage && page <= MAX_MEMBER_PAGES);

    return items;
}

/**
 * Loads active organization members for choosing a direct conversation
 * recipient. Reuses the members feature's server action and feedback errors.
 */
export function useMessageMembers(enabled = true) {
    return useQuery({
        queryKey: messagesKeys.eligibleMembers(),
        queryFn: loadActiveMembers,
        enabled,
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
