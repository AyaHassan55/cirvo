"use client";

import { useQuery } from "@tanstack/react-query";

import { getMemberTeams } from "../api/members";
import { MembersRequestError } from "../utils/members";
import { membersKeys } from "./queryKeys";

/**
 * Loads organization teams for the team filter. Failures are non-fatal: the
 * dashboard falls back to teams present in the current member rows.
 */
export function useMemberTeams() {
    return useQuery({
        queryKey: membersKeys.teams(),
        queryFn: async () => {
            const result = await getMemberTeams();

            if (!result.success) {
                throw new MembersRequestError(result.error);
            }

            return result.data;
        },
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
