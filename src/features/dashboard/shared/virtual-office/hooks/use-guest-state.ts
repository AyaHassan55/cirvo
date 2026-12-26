"use client";

import { useQuery } from "@tanstack/react-query";

import { getGuestSessionAuth } from "../api/guest-session";


export function useGuestState() {
    return useQuery({
        queryKey: ["virtual-office", "guest-state"],
        queryFn: async () => {
            const session = await getGuestSessionAuth();
            if (!session.authenticated) {
                return {
                    status: "unauthenticated" as const,
                    organization: null,
                    room: null,
                    permissions: {
                        microphone: false,
                        camera: false,
                        screen_share: false,
                        chat: false,
                    },
                    expires_at: "",
                };
            }
            // The guest session auth already resolves the authenticated
            // credential. The detailed guest state is loaded from the office
            // context once the guest is admitted.
            return {
                status: "waiting" as const,
                organization: null,
                room: null,
                permissions: {
                    microphone: false,
                    camera: false,
                    screen_share: false,
                    chat: false,
                },
                expires_at: "",
            };
        },
        retry: false,
        gcTime: 0,
        staleTime: 30000,
    });
}