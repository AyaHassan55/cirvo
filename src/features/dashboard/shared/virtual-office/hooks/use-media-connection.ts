"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LocalTrackPublication, Room, TrackPublication } from "livekit-client";

import type { OfficeActionError } from "../types/office-api.types";
import type {
    MediaConnectionPhase,
    MediaParticipantSnapshot,
    MediaRoomSnapshot,
} from "../types/office-connection.types";
import {
    canUseCamera,
    canUseMicrophone,
    canUseScreenShare,
    toOfficeError,
} from "../utils/office";

export interface MediaTokenAcquisition {
    token: string;
    url: string;
    room: string | null;
    sources: string[];
    host: boolean;
    expiresAtMs: number | null;
}

export type AcquireMediaToken = (input: {
    roomId: string | null;
}) => Promise<MediaTokenAcquisition>;

export interface MediaConnectedInfo {
    meetingRoomId: string | null;
    roomId: string | null;
    roomName: string | null;
    host: boolean;
    sources: string[];
}

interface UseMediaConnectionOptions {
    acquireToken: AcquireMediaToken;
    onError?: (error: OfficeActionError) => void;
    onConnected?: (info: MediaConnectedInfo) => void;
}

interface ActiveMediaMeta {
    canScreenShare: boolean;
    host: boolean;
    roomId: string | null;
    roomName: string | null;
    meetingRoomId: string | null;
    sources: string[];
}

export interface JoinMediaOptions {
    roomId: string | null;
    enableMicrophone?: boolean;
    enableCamera?: boolean;
    enableScreenShare?: boolean;
}

const INITIAL_SNAPSHOT: MediaRoomSnapshot = {
    phase: "idle",
    participants: [],
    localMicEnabled: false,
    localCameraEnabled: false,
    localScreenShareEnabled: false,
    canScreenShare: false,
    host: false,
    roomId: null,
    roomName: null,
    meetingRoomId: null,
};

function mapMediaError(error: unknown): OfficeActionError {
    const name =
        typeof error === "object" && error !== null && "name" in error
            ? String((error as { name?: unknown }).name ?? "")
            : "";
    const message = error instanceof Error ? error.message : "";
    const normalized = `${name} ${message}`.toLowerCase();

    if (
        normalized.includes("notallowed") ||
        normalized.includes("permission") ||
        normalized.includes("denied")
    ) {
        return {
            code: "MEDIA_PERMISSION_DENIED",
            message: "Camera or microphone permission was denied.",
        };
    }

    return {
        code: "NETWORK_ERROR",
        message: "Unable to connect to the media room.",
    };
}

function readTrack(
    participant: {
        trackPublications: Map<string, TrackPublication>;
    },
    source: string,
): MediaStreamTrack | null {
    for (const publication of participant.trackPublications.values()) {
        if (String(publication.source) !== source) {
            continue;
        }
        if (publication.isMuted) {
            return null;
        }
        const track = publication.track;
        if (track && "mediaStreamTrack" in track) {
            return track.mediaStreamTrack ?? null;
        }
    }
    return null;
}

function buildParticipants(room: Room): MediaParticipantSnapshot[] {
    const all = [room.localParticipant, ...room.remoteParticipants.values()];
    return all.map((participant) => {
        const cameraTrack = readTrack(participant, "camera");
        const screenTrack = readTrack(participant, "screen_share");
        const audioTrack = readTrack(participant, "microphone");
        return {
            identity: participant.identity,
            name: participant.name || participant.identity,
            isLocal: participant.isLocal,
            isSpeaking: participant.isSpeaking,
            micEnabled: participant.isMicrophoneEnabled,
            cameraEnabled: participant.isCameraEnabled,
            screenSharing: participant.isScreenShareEnabled,
            cameraTrack,
            screenTrack,
            audioTrack,
        };
    });
}

export function useMediaConnection({
    acquireToken,
    onError,
    onConnected,
}: UseMediaConnectionOptions) {
    const [snapshot, setSnapshot] =
        useState<MediaRoomSnapshot>(INITIAL_SNAPSHOT);
    const [error, setError] = useState<OfficeActionError | null>(null);
    const [retryAvailableAt, setRetryAvailableAt] = useState<number | null>(
        null,
    );

    const snapshotRef = useRef<MediaRoomSnapshot>(INITIAL_SNAPSHOT);
    const roomRef = useRef<Room | null>(null);
    const activeMetaRef = useRef<ActiveMediaMeta | null>(null);
    const busyRef = useRef(false);
    const attemptRef = useRef(0);
    const intentionalRef = useRef(false);
    const mountedRef = useRef(true);
    const retryAvailableRef = useRef<number | null>(null);

    const acquireRef = useRef(acquireToken);
    const onErrorRef = useRef(onError);
    const onConnectedRef = useRef(onConnected);

    useEffect(() => {
        acquireRef.current = acquireToken;
        onErrorRef.current = onError;
        onConnectedRef.current = onConnected;
    }, [acquireToken, onError, onConnected]);

    const applySnapshot = useCallback(
        (updater: (current: MediaRoomSnapshot) => MediaRoomSnapshot) => {
            if (!mountedRef.current) {
                return;
            }
            setSnapshot((current) => {
                const next = updater(current);
                snapshotRef.current = next;
                return next;
            });
        },
        [],
    );

    const setPhase = useCallback(
        (next: MediaConnectionPhase) => {
            applySnapshot((current) =>
                current.phase === next ? current : { ...current, phase: next },
            );
        },
        [applySnapshot],
    );

    const failWith = useCallback(
        (officeError: OfficeActionError) => {
            if (officeError.code === "RATE_LIMIT" && officeError.retryAfter) {
                const until = Date.now() + officeError.retryAfter * 1000;
                retryAvailableRef.current = until;
                if (mountedRef.current) {
                    setRetryAvailableAt(until);
                }
            }
            if (mountedRef.current) {
                setError(officeError);
            }
            setPhase("error");
            onErrorRef.current?.(officeError);
        },
        [setPhase],
    );

    const refreshSnapshot = useCallback(() => {
        const room = roomRef.current;
        const meta = activeMetaRef.current;
        if (!room || !meta) {
            return;
        }
        const participants = buildParticipants(room);
        const local = participants.find((participant) => participant.isLocal);
        applySnapshot((current) => ({
            ...current,
            phase:
                current.phase === "reconnecting"
                    ? "reconnecting"
                    : "connected",
            participants,
            localMicEnabled: local?.micEnabled ?? false,
            localCameraEnabled: local?.cameraEnabled ?? false,
            localScreenShareEnabled: local?.screenSharing ?? false,
            canScreenShare: meta.canScreenShare,
            host: meta.host,
            roomId: meta.roomId,
            roomName: meta.roomName,
            meetingRoomId: meta.meetingRoomId,
        }));
    }, [applySnapshot]);

    const teardownRoomInternal = useCallback(() => {
        const room = roomRef.current;
        roomRef.current = null;
        activeMetaRef.current = null;
        if (room) {
            try {
                room.removeAllListeners();
            } catch {
                // Ignore listener cleanup errors during teardown.
            }
            try {
                const localPublications = room.localParticipant
                    .trackPublications as Map<string, LocalTrackPublication>;
                for (const publication of localPublications.values()) {
                    try {
                        publication.track?.stop();
                    } catch {
                        // Stop remaining tracks even if one already ended.
                    }
                }
            } catch {
                // Local participant may already be torn down by LiveKit.
            }
            try {
                void room.disconnect();
            } catch {
                // The room may be already disconnected.
            }
        }
    }, []);

    const applyLocalMediaError = useCallback(
        (caught: unknown) => {
            const mapped = mapMediaError(caught);
            onErrorRef.current?.(mapped);
            refreshSnapshot();
        },
        [refreshSnapshot],
    );

    const setMicrophoneEnabled = useCallback(
        async (enabled: boolean): Promise<boolean> => {
            const room = roomRef.current;
            if (!room) {
                return false;
            }
            if (
                enabled &&
                !canUseMicrophone(activeMetaRef.current?.sources ?? [])
            ) {
                onErrorRef.current?.({
                    code: "SOURCE_NOT_ALLOWED",
                    message: "Microphone is not allowed for this session.",
                });
                return false;
            }
            try {
                const publication = await room.localParticipant.setMicrophoneEnabled(
                    enabled,
                );
                if (enabled && !publication) {
                    onErrorRef.current?.({
                        code: "SOURCE_NOT_ALLOWED",
                        message: "Microphone is not available.",
                    });
                }
                refreshSnapshot();
                return Boolean(publication) || !enabled;
            } catch (caught) {
                applyLocalMediaError(caught);
                return false;
            }
        },
        [applyLocalMediaError, refreshSnapshot],
    );

    const setCameraEnabled = useCallback(
        async (enabled: boolean): Promise<boolean> => {
            const room = roomRef.current;
            if (!room) {
                return false;
            }
            if (enabled && !canUseCamera(activeMetaRef.current?.sources ?? [])) {
                onErrorRef.current?.({
                    code: "SOURCE_NOT_ALLOWED",
                    message: "Camera is not allowed for this session.",
                });
                return false;
            }
            try {
                const publication = await room.localParticipant.setCameraEnabled(
                    enabled,
                );
                if (enabled && !publication) {
                    onErrorRef.current?.({
                        code: "SOURCE_NOT_ALLOWED",
                        message: "Camera is not available.",
                    });
                }
                refreshSnapshot();
                return Boolean(publication) || !enabled;
            } catch (caught) {
                applyLocalMediaError(caught);
                return false;
            }
        },
        [applyLocalMediaError, refreshSnapshot],
    );

    const setScreenShareEnabled = useCallback(
        async (enabled: boolean): Promise<boolean> => {
            const room = roomRef.current;
            if (!room) {
                return false;
            }
            const meta = activeMetaRef.current;
            if (enabled && !meta?.canScreenShare) {
                const officeError: OfficeActionError = {
                    code: "SCREEN_SHARE_NOT_ALLOWED",
                    message: "Screen sharing is not allowed for this session.",
                };
                onErrorRef.current?.(officeError);
                return false;
            }
            try {
                const publication =
                    await room.localParticipant.setScreenShareEnabled(enabled);
                if (enabled && !publication) {
                    onErrorRef.current?.({
                        code: "SCREEN_SHARE_NOT_ALLOWED",
                        message: "Screen sharing is not allowed.",
                    });
                }
                refreshSnapshot();
                return Boolean(publication) || !enabled;
            } catch (caught) {
                applyLocalMediaError(caught);
                return false;
            }
        },
        [applyLocalMediaError, refreshSnapshot],
    );

    const connect = useCallback(
        async (options: JoinMediaOptions): Promise<boolean> => {
            if (busyRef.current) {
                return false;
            }
            const retryAt = retryAvailableRef.current;
            if (retryAt !== null && Date.now() < retryAt) {
                return false;
            }

            const currentRoom = roomRef.current;
            const currentMeta = activeMetaRef.current;
            if (currentRoom && currentMeta) {
                if (currentMeta.meetingRoomId === options.roomId) {
                    return true;
                }
                teardownRoomInternal();
                applySnapshot((current) => ({
                    ...INITIAL_SNAPSHOT,
                    phase: current.phase,
                }));
            }

            busyRef.current = true;
            const attempt = ++attemptRef.current;
            intentionalRef.current = false;
            if (mountedRef.current) {
                setError(null);
            }
            applySnapshot((current) => ({
                ...current,
                phase: "requesting_token",
            }));

            let tokenData: MediaTokenAcquisition;
            try {
                tokenData = await acquireRef.current({
                    roomId: options.roomId,
                });
            } catch (caught) {
                if (attempt === attemptRef.current) {
                    busyRef.current = false;
                    failWith(toOfficeError(caught));
                }
                return false;
            }

            if (attempt !== attemptRef.current || intentionalRef.current) {
                return false;
            }
            if (
                tokenData.expiresAtMs !== null &&
                tokenData.expiresAtMs <= Date.now()
            ) {
                busyRef.current = false;
                failWith({
                    code: "TOKEN_EXPIRED",
                    message: "The media token expired before connecting.",
                });
                return false;
            }

            if (options.enableMicrophone && !canUseMicrophone(tokenData.sources)) {
                busyRef.current = false;
                failWith({
                    code: "SOURCE_NOT_ALLOWED",
                    message: "Microphone is not allowed for this session.",
                });
                return false;
            }

            if (options.enableCamera && !canUseCamera(tokenData.sources)) {
                busyRef.current = false;
                failWith({
                    code: "SOURCE_NOT_ALLOWED",
                    message: "Camera is not allowed for this session.",
                });
                return false;
            }

            if (
                options.enableScreenShare &&
                !canUseScreenShare(tokenData.sources)
            ) {
                busyRef.current = false;
                failWith({
                    code: "SCREEN_SHARE_NOT_ALLOWED",
                    message: "Screen sharing is not allowed for this session.",
                });
                return false;
            }

            applySnapshot((current) => ({
                ...current,
                phase: "connecting",
                canScreenShare: canUseScreenShare(tokenData.sources),
                host: tokenData.host,
                roomId: tokenData.room,
                roomName: tokenData.room,
                meetingRoomId: options.roomId,
            }));

            let room: Room | null = null;
            try {
                const livekit = await import("livekit-client");
                if (attempt !== attemptRef.current || intentionalRef.current) {
                    return false;
                }
                room = new livekit.Room({
                    adaptiveStream: true,
                    dynacast: true,
                });
                roomRef.current = room;
                activeMetaRef.current = {
                    canScreenShare: canUseScreenShare(tokenData.sources),
                    host: tokenData.host,
                    roomId: tokenData.room,
                    roomName: tokenData.room,
                    meetingRoomId: options.roomId,
                    sources: tokenData.sources,
                };

                const events = livekit.RoomEvent;
                const handleRoomUpdate = () => {
                    if (attempt === attemptRef.current) {
                        refreshSnapshot();
                    }
                };
                room.on(events.Connected, handleRoomUpdate);
                room.on(events.ParticipantConnected, handleRoomUpdate);
                room.on(events.ParticipantDisconnected, handleRoomUpdate);
                room.on(events.TrackSubscribed, handleRoomUpdate);
                room.on(events.TrackUnsubscribed, handleRoomUpdate);
                room.on(events.TrackPublished, handleRoomUpdate);
                room.on(events.TrackUnpublished, handleRoomUpdate);
                room.on(events.TrackMuted, handleRoomUpdate);
                room.on(events.TrackUnmuted, handleRoomUpdate);
                room.on(events.LocalTrackPublished, handleRoomUpdate);
                room.on(events.LocalTrackUnpublished, handleRoomUpdate);
                room.on(events.ActiveSpeakersChanged, handleRoomUpdate);
                room.on(events.ParticipantPermissionsChanged, handleRoomUpdate);

                room.on(events.Reconnecting, () => {
                    if (attempt === attemptRef.current) {
                        setPhase("reconnecting");
                    }
                });
                room.on(events.Reconnected, () => {
                    if (attempt === attemptRef.current) {
                        refreshSnapshot();
                    }
                });
                room.on(events.MediaDevicesError, () => {
                    if (attempt === attemptRef.current) {
                        const permissionError: OfficeActionError = {
                            code: "MEDIA_PERMISSION_DENIED",
                            message:
                                "Camera or microphone permission was denied.",
                        };
                        onErrorRef.current?.(permissionError);
                    }
                });
                room.on(events.Disconnected, () => {
                    if (
                        attempt !== attemptRef.current ||
                        intentionalRef.current
                    ) {
                        return;
                    }
                    roomRef.current = null;
                    activeMetaRef.current = null;
                    busyRef.current = false;
                    applySnapshot(() => ({
                        ...INITIAL_SNAPSHOT,
                        phase: "error",
                    }));
                    failWith({
                        code: "NETWORK_ERROR",
                        message: "Media connection lost.",
                    });
                });

                await room.connect(tokenData.url, tokenData.token, {
                    autoSubscribe: true,
                });

                if (attempt !== attemptRef.current || intentionalRef.current) {
                    teardownRoomInternal();
                    return false;
                }

                busyRef.current = false;
                if (mountedRef.current) {
                    setError(null);
                    setRetryAvailableAt(null);
                }
                retryAvailableRef.current = null;

                refreshSnapshot();
                onConnectedRef.current?.({
                    meetingRoomId: options.roomId,
                    roomId: tokenData.room,
                    roomName: tokenData.room,
                    host: tokenData.host,
                    sources: tokenData.sources,
                });

                if (options.enableMicrophone) {
                    await setMicrophoneEnabled(true);
                }
                if (options.enableCamera) {
                    await setCameraEnabled(true);
                }
                if (options.enableScreenShare) {
                    await setScreenShareEnabled(true);
                }
                return true;
            } catch (caught) {
                if (attempt !== attemptRef.current) {
                    return false;
                }
                busyRef.current = false;
                if (roomRef.current === room) {
                    teardownRoomInternal();
                }
                applySnapshot(() => ({
                    ...INITIAL_SNAPSHOT,
                    phase: "error",
                }));
                failWith(mapMediaError(caught));
                return false;
            }
        },
        [
            applySnapshot,
            failWith,
            refreshSnapshot,
            setCameraEnabled,
            setMicrophoneEnabled,
            setPhase,
            setScreenShareEnabled,
            teardownRoomInternal,
        ],
    );

    const join = useCallback(
        async (options: JoinMediaOptions): Promise<boolean> => {
            const currentRoom = roomRef.current;
            const currentMeta = activeMetaRef.current;
            if (currentRoom && currentMeta?.meetingRoomId === options.roomId) {
                if (options.enableMicrophone) {
                    await setMicrophoneEnabled(true);
                }
                if (options.enableCamera) {
                    await setCameraEnabled(true);
                }
                if (options.enableScreenShare) {
                    await setScreenShareEnabled(true);
                }
                return true;
            }
            return connect(options);
        },
        [connect, setCameraEnabled, setMicrophoneEnabled, setScreenShareEnabled],
    );

    const disconnect = useCallback(() => {
        intentionalRef.current = true;
        attemptRef.current += 1;
        busyRef.current = false;
        teardownRoomInternal();
        snapshotRef.current = {
            ...INITIAL_SNAPSHOT,
            phase: "disconnected",
        };
        retryAvailableRef.current = null;
        if (mountedRef.current) {
            setSnapshot(snapshotRef.current);
            setError(null);
            setRetryAvailableAt(null);
        }
    }, [teardownRoomInternal]);

    const clearError = useCallback(() => {
        if (mountedRef.current) {
            setError(null);
        }
    }, []);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
            intentionalRef.current = true;
            attemptRef.current += 1;
            busyRef.current = false;
            teardownRoomInternal();
        };
    }, [teardownRoomInternal]);

    return {
        snapshot,
        error,
        retryAvailableAt,
        join,
        connect,
        disconnect,
        clearError,
        setMicrophoneEnabled,
        setCameraEnabled,
        setScreenShareEnabled,
    };
}
