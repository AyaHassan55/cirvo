"use client";

import { useMutation } from "@tanstack/react-query";

import {
    setGuestMeetingHand,
    requestGuestMediaToken,
    requestGuestWorldToken,
} from "../api/office-guest";
import { muteMeetingParticipant } from "../api/office-meeting";
import {
    requestMemberMediaToken,
    requestMemberWorldToken,
} from "../api/office-tokens";
import type {
    GuestMeetingHandInput,
    MuteMeetingParticipantInput,
    RequestGuestMediaTokenInput,
    RequestGuestWorldTokenInput,
    RequestMediaTokenInput,
    RequestWorldTokenInput,
} from "../types/office-api.types";
import { unwrapOfficeResult } from "../utils/office";

/**
 * Token/control mutations intentionally use `gcTime: 0` and never persist
 * tokens. Tokens are consumed immediately by the connection managers and are
 * discarded when the mutation state is cleared or the component unmounts.
 */
const officeMutationOptions = {
    retry: false as const,
    gcTime: 0,
};

export function useMemberWorldTokenRequest() {
    return useMutation({
        mutationKey: ["virtual-office", "member-world-token"],
        mutationFn: async (input: RequestWorldTokenInput) =>
            unwrapOfficeResult(await requestMemberWorldToken(input)),
        ...officeMutationOptions,
    });
}

export function useMemberMediaTokenRequest() {
    return useMutation({
        mutationKey: ["virtual-office", "member-media-token"],
        mutationFn: async (input: RequestMediaTokenInput) =>
            unwrapOfficeResult(await requestMemberMediaToken(input)),
        ...officeMutationOptions,
    });
}

export function useGuestWorldTokenRequest() {
    return useMutation({
        mutationKey: ["virtual-office", "guest-world-token"],
        mutationFn: async (input: RequestGuestWorldTokenInput) =>
            unwrapOfficeResult(await requestGuestWorldToken(input)),
        ...officeMutationOptions,
    });
}

export function useGuestMediaTokenRequest() {
    return useMutation({
        mutationKey: ["virtual-office", "guest-media-token"],
        mutationFn: async (input: RequestGuestMediaTokenInput) =>
            unwrapOfficeResult(await requestGuestMediaToken(input)),
        ...officeMutationOptions,
    });
}

export function useGuestHandRequest() {
    return useMutation({
        mutationKey: ["virtual-office", "guest-hand"],
        mutationFn: async (input: GuestMeetingHandInput) =>
            unwrapOfficeResult(await setGuestMeetingHand(input)),
        ...officeMutationOptions,
    });
}

export function useHostMuteRequest() {
    return useMutation({
        mutationKey: ["virtual-office", "host-mute"],
        mutationFn: async (input: MuteMeetingParticipantInput) =>
            unwrapOfficeResult(await muteMeetingParticipant(input)),
        ...officeMutationOptions,
    });
}
