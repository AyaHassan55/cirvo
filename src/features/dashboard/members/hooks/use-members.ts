"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getMembers } from "../api/members";
import type { MembersQueryParams } from "../types";
import {
    MembersRequestError,
    normalizeMembersQueryParams,
} from "../utils/members";
import { membersKeys } from "./queryKeys";

/**
 * Loads organization members through the server action. Backend cookies stay
 * on the server; only the normalized list and pagination metadata reach the
 * browser. Previous rows stay visible while a new page/filter is fetched.
 */
export function useMembers(params: MembersQueryParams) {
    const normalizedParams = normalizeMembersQueryParams(params);

    return useQuery({
        queryKey: membersKeys.list(normalizedParams),
        queryFn: async () => {
            const result = await getMembers(normalizedParams);

            if (!result.success) {
                throw new MembersRequestError(result.error);
            }

            return result.data;
        },
        placeholderData: keepPreviousData,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
