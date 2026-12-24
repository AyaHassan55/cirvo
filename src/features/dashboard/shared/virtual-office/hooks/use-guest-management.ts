"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
    guestLeave,
    getWaitingGuests,
    admitWaitingGuest,
    denyWaitingGuest,
} from "@/lib/auth/api-client";


/**
 * Guest management mutations use `retry: false` and `gcTime: 0`.
 * Guest sessions are ephemeral and never persisted.
 */
const guestMutationOptions = {
    retry: false as const,
    gcTime: 0,
};

/**
 * Hook for guest leave action.
 * Connects to POST /guest/leave endpoint.
 */
export function useGuestLeave() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["virtual-office", "guest", "leave"],
        mutationFn: async () => {
            await guestLeave();
            // 204 No Content - no data to return
            return {};
        },
        ...guestMutationOptions,
        onSuccess: () => {
            // Invalidate guest-related queries
            queryClient.invalidateQueries({
                queryKey: ["virtual-office", "guest", "state"],
            });
            queryClient.invalidateQueries({
                queryKey: ["virtual-office", "waiting-guests"],
            });
        },
    });
}

/**
 * Hook for fetching waiting guests list.
 * Connects to GET /orgs/{organization}/guests endpoint.
 * Returns guest IDs ordered oldest first.
 */
export function useWaitingGuests(organizationId: string) {
    return useQuery({
        queryKey: ["virtual-office", "waiting-guests", organizationId],
        queryFn: async () => {
            return await getWaitingGuests(organizationId);
        },
        ...guestMutationOptions,
        staleTime: 30000,
        refetchOnWindowFocus: false,
        enabled: organizationId.length > 0,
    });
}

/**
 * Hook for admitting a waiting guest.
 * Connects to POST /orgs/{organization}/guests/{guest}/admit endpoint.
 */
export function useAdmitGuest(organizationId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: [
            "virtual-office",
            "guest",
            "admit",
            organizationId,
        ],
        mutationFn: async (guestId: string) =>
            await admitWaitingGuest(organizationId, guestId),
        ...guestMutationOptions,
        onSuccess: () => {
            // Invalidate and refetch waiting guests
            queryClient.invalidateQueries({
                queryKey: ["virtual-office", "waiting-guests", organizationId],
            });
            // Optionally refetch guest state
            queryClient.invalidateQueries({
                queryKey: ["virtual-office", "guest", "state"],
            });
        },
        onError: () => {
            // Do not remove guest from waiting list on error
            toast({
                title: "Error",
                description: "Failed to admit guest",
                variant: "destructive",
            });
        },
    });
}

/**
 * Hook for denying a waiting guest.
 * Connects to POST /orgs/{organization}/guests/{guest}/deny endpoint.
 */
export function useDenyGuest(organizationId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: [
            "virtual-office",
            "guest",
            "deny",
            organizationId,
        ],
        mutationFn: async (guestId: string) =>
            await denyWaitingGuest(organizationId, guestId),
        ...guestMutationOptions,
        onSuccess: () => {
            // Invalidate and refetch waiting guests
            queryClient.invalidateQueries({
                queryKey: ["virtual-office", "waiting-guests", organizationId],
            });
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to deny guest",
                variant: "destructive",
            });
        },
    });
}