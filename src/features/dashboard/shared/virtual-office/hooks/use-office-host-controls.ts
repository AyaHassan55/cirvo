"use client";

import { useMutation } from "@tanstack/react-query";

import {
    lowerMeetingHands,
    setMeetingScreenShare,
} from "../api/office-meeting";
import type {
    LowerMeetingHandsInput,
    SetMeetingScreenShareInput,
} from "../types/office-api.types";
import { unwrapOfficeResult } from "../utils/office";

/**
 * Host meeting mutations never retry automatically and discard cached
 * payloads immediately. They are guarded by pending state in the office
 * controller so repeated submissions cannot overlap.
 */
const hostControlMutationOptions = {
    retry: false as const,
    gcTime: 0,
};

export function useHostScreenShareRequest() {
    return useMutation({
        mutationKey: ["virtual-office", "host-screen-share"],
        mutationFn: async (input: SetMeetingScreenShareInput) =>
            unwrapOfficeResult(await setMeetingScreenShare(input)),
        ...hostControlMutationOptions,
    });
}

export function useHostLowerHandsRequest() {
    return useMutation({
        mutationKey: ["virtual-office", "host-lower-hands"],
        mutationFn: async (input: LowerMeetingHandsInput) =>
            unwrapOfficeResult(await lowerMeetingHands(input)),
        ...hostControlMutationOptions,
    });
}
