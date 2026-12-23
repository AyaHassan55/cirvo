"use client";

import { useQuery } from "@tanstack/react-query";

import { getOrganizationMember } from "../api/members";
import { MembersRequestError } from "../utils/members";
import { membersKeys } from "./queryKeys";

export function useOrganizationMember(membershipId: string) {
    return useQuery({
        queryKey: membersKeys.detail(membershipId),
        queryFn: async () => {
            const result = await getOrganizationMember(membershipId);
            if (!result.success) {
                throw new MembersRequestError(result.error);
            }
            return result.data;
        },
        enabled: Boolean(membershipId),
        retry: false,
    });
}
