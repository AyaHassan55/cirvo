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
            // The guest session auth already fetches the guest state,
            // but we need to extract the relevant fields.
            // The actual guest state is available through the office context.
            // For now, return a minimal state based on session.
            return {
                status: session.status ?? "waiting" as const,
                organization: session.organization
                    ? { id: session.organization.id, name: session.organization.name }
                    : null,
                room: session.room ?? null,
                permissions: session.permissions ?? {
                    microphone: false,
                    camera: false,
                    screen_share: false,
                    chat: false,
                },
                expires_at: session.expires_at ?? "",
            };
        },
        retry: false,
        gcTime: 0,
        staleTime: 30000,
    });
}