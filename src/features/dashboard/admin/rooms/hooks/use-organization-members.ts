"use client";

import { useQuery } from "@tanstack/react-query";

import { getMembers } from "@/features/dashboard/members/api/members";
import type { Member } from "@/features/dashboard/members/types";
import { MembersRequestError } from "@/features/dashboard/members/utils/members";

import { roomsKeys } from "./queryKeys";

const MAX_MEMBER_PAGES = 25;

async function loadAllMembers(): Promise<Member[]> {
    const items: Member[] = [];
    let page = 1;
    let lastPage = 1;

    do {
        const result = await getMembers({ page });
        if (!result.success) {
            throw new MembersRequestError(result.error);
        }
        items.push(...result.data.items);
        lastPage = result.data.meta.lastPage;
        page += 1;
    } while (page <= lastPage && page <= MAX_MEMBER_PAGES);

    return items;
}

export function useOrganizationMembers(organizationId: string) {
    return useQuery({
        queryKey: roomsKeys.organizationMembers(organizationId),
        queryFn: loadAllMembers,
        enabled: Boolean(organizationId),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
