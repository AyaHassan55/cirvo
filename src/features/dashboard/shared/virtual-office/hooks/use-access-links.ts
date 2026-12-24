"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { lookupAccessLink, requestInviteSmsCode, acceptAccessLink } from "@/lib/auth/api-client";

/**
 * Access link queries use `gcTime: 0` and appropriate `staleTime`
 * since link state is ephemeral and user-driven.
 */
const accessLinkQueryOptions = {
    staleTime: 30000,
    gcTime: 0,
};

const accessLinkMutationOptions = {
    retry: false as const,
    gcTime: 0,
};

/**
 * Hook for looking up an access link by token.
 * Public endpoint - no authentication required.
 * 
 * @param token - The access link token
 */
export function useLookupAccessLink(token: string) {
    return useQuery({
        queryKey: ["virtual-office", "access-link", "lookup", token],
        queryFn: async () => {
            const result = await lookupAccessLink(token);
            return result?.data;
        },
        ...accessLinkQueryOptions,
        enabled: token.length > 0,
        retry: false,
    });
}

/**
 * Hook for requesting an invitation SMS code.
 * Only for invitation link type.
 * 
 * @param token - The access link token
 */
export function useRequestInviteSmsCode(token: string) {
    return useMutation({
        mutationKey: ["virtual-office", "access-link", "sms-code", token],
        mutationFn: async () => {
            const result = await requestInviteSmsCode(token);
            return result?.message;
        },
        ...accessLinkMutationOptions,
    });
}

/**
 * Hook for accepting an access link.
 * Must be called from browser session.
 * 
 * @param token - The access link token
 * @param body - The acceptance body
 */
export function useAcceptAccessLink(token: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["virtual-office", "access-link", "accept", token],
        mutationFn: async (body: {
            display_name?: string;
            code?: string;
            password?: string;
            password_confirmation?: string;
        }) => {
            const result = await acceptAccessLink(token, body);
            return result?.data;
        },
        ...accessLinkMutationOptions,
        onSuccess: () => {
            // Invalidate relevant queries based on link type
            queryClient.invalidateQueries({
                queryKey: ["virtual-office", "access-link", "lookup", token],
            });
            // The accepted link state will be handled by the caller
            // based on the link type and backend response
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to accept access link",
                variant: "destructive",
            });
        },
    });
}