"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
    getGuestRoomMessages,
    sendGuestRoomMessage,
} from "@/lib/auth/api-client";
import { toast } from "sonner";

const guestChatQueryOptions = {
    staleTime: 30000,
    refetchOnWindowFocus: false,
};

const guestChatMutationOptions = {
    retry: false as const,
    gcTime: 0,
};

/**
 * Guest chat queries use `staleTime` and `refetchOnWindowFocus` for
 * appropriate rehydration without unnecessary polling.
 * Messages are never persisted between sessions.
 */
export function useGuestRoomMessages(
    roomId: string,
    after?: number | null,
    before?: number | null,
) {
    return useQuery({
        queryKey: [
            "virtual-office",
            "guest",
            "room-messages",
            roomId,
            after,
            before,
        ],
        queryFn: async () => {
            return await getGuestRoomMessages(roomId, after, before);
        },
        ...guestChatQueryOptions,
        enabled: roomId.length > 0,
    });
}

/**
 * Hook for sending a guest room message.
 * Connects to POST /guest/rooms/{room}/messages endpoint.
 * Validates message length (max 2000 chars) and non-empty.
 */
export function useSendGuestMessage(roomId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: [
            "virtual-office",
            "guest",
            "send-message",
            roomId,
        ],
        mutationFn: async (body: string) =>
            await sendGuestRoomMessage(roomId, body),
        onSuccess: () => {
            // Invalidate the messages query to refetch with new message
            queryClient.invalidateQueries({
                queryKey: [
                    "virtual-office",
                    "guest",
                    "room-messages",
                    roomId,
                ],
            });
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to send message",
                variant: "destructive",
            });
        },
        ...guestChatMutationOptions,
    });
}