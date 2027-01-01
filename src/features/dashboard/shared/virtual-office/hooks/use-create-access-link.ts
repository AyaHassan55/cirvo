"use client";

import { useMutation } from "@tanstack/react-query";

import { createAccessLink, revokeAccessLink } from "@/lib/auth/api-client";
import type { CreateAccessLinkInput } from "../types/office-api.types";

/**
 * Access link mutations intentionally use `retry: false` and `gcTime: 0`.
 * Tokens are consumed immediately by the connection managers and are
 * discarded when the mutation state is cleared or the component unmounts.
 * The access link token is shown only once in the creation response;
 * it is not stored persistently.
 */
const accessLinkMutationOptions = {
    retry: false as const,
    gcTime: 0,
};

export function useCreateAccessLink() {
    return useMutation({
        mutationKey: ["virtual-office", "access-link", "create"],
        mutationFn: async (input: CreateAccessLinkInput & { organizationId: string }) => {
            const { organizationId, ...payload } = input;
            return createAccessLink(organizationId, payload);
        },
        ...accessLinkMutationOptions,
    });
}

export function useRevokeAccessLink() {
    return useMutation({
        mutationKey: ["virtual-office", "access-link", "revoke"],
        mutationFn: async (organizationAccessLink: { organizationId: string; accessLinkId: string }) =>
            revokeAccessLink(
                organizationAccessLink.organizationId,
                organizationAccessLink.accessLinkId,
            ),
        ...accessLinkMutationOptions,
    });
}
