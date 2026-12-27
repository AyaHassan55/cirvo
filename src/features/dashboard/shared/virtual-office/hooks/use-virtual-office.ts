"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type {
    GuestWorkspace,
    MeetingMutePayload,
    OfficeActionError,
} from "../types/office-api.types";
import type { OfficeConnectionPhase } from "../types/office-connection.types";
import type { OfficeParticipant } from "../types/virtual-office.types";
import {
    getAvatarColor,
    getInitials,
    OfficeRequestError,
    toOfficeError,
} from "../utils/office";
import {
    getOfficeErrorMessage,
    type OfficeTranslate,
} from "../utils/office-messages";
import { useMediaConnection } from "./use-media-connection";
import { useMemberOfficeBootstrap, useGuestOfficeBootstrap } from "./use-office-bootstrap";
import {
    useHostLowerHandsRequest,
    useHostScreenShareRequest,
} from "./use-office-host-controls";
import {
    useGuestHandRequest,
    useGuestMediaTokenRequest,
    useGuestWorldTokenRequest,
    useHostMuteRequest,
    useMemberMediaTokenRequest,
    useMemberWorldTokenRequest,
} from "./use-office-tokens";
import { useWorldConnection } from "./use-world-connection";
import {
    useStartRecording,
} from "@/features/dashboard/recordings/hooks/use-start-recording";
import {
    useStopRecording,
} from "@/features/dashboard/recordings/hooks/use-stop-recording";

interface UseVirtualOfficeOptions {
    kind: "member" | "guest";
    workspaceId: string | null;
    roomId: string | null;
}

export function useVirtualOffice({
    kind,
    workspaceId: requestedWorkspaceId,
    roomId: requestedRoomId,
}: UseVirtualOfficeOptions) {
    const t = useTranslations("dashboardCommon.virtualOffice");
    const translateError = useCallback<OfficeTranslate>(
        (key, values) =>
            (t as unknown as OfficeTranslate)(key, values),
        [t],
    );

    // ------------------------------------------------------------------
    // Server state: bootstrap
    // ------------------------------------------------------------------
    const memberBootstrapQuery = useMemberOfficeBootstrap(
        requestedWorkspaceId,
        requestedRoomId,
        kind === "member",
    );
    const guestBootstrapQuery = useGuestOfficeBootstrap(kind === "guest");
    const bootstrapQuery =
        kind === "member" ? memberBootstrapQuery : guestBootstrapQuery;
    const bootstrapData = bootstrapQuery.data;
    const memberContext =
        bootstrapData?.kind === "member" ? bootstrapData : null;
    const guestBootstrap =
        bootstrapData?.kind === "guest" ? bootstrapData : null;
    const bootstrapError = bootstrapQuery.isError
        ? toOfficeError(bootstrapQuery.error)
        : null;

    const memberWorkspace = memberContext?.workspace ?? null;
    const memberWorkspaceId = memberWorkspace?.id ?? null;
    const selectedRoomId = memberContext?.selectedRoomId ?? null;

    // ------------------------------------------------------------------
    // Local UI/session state (never tokens, never connection objects)
    // ------------------------------------------------------------------
    const [leftOffice, setLeftOffice] = useState(false);
    const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
    const [sessionExpired, setSessionExpired] = useState(false);
    const [guestAdmitted, setGuestAdmitted] = useState(false);
    const [guestWorkspace, setGuestWorkspace] =
        useState<GuestWorkspace | null>(null);
    const [guestAdmissionAttempted, setGuestAdmissionAttempted] =
        useState(false);
    const [handState, setHandState] = useState<{
        roomId: string | null;
        raised: boolean;
    }>({ roomId: null, raised: false });
    const [hostMuteStateByRoom, setHostMuteStateByRoom] = useState<{
        roomId: string | null;
        state: MeetingMutePayload;
    } | null>(null);
    const [mediaActionPending, setMediaActionPending] = useState(false);
    const [handPending, setHandPending] = useState(false);
    const [hostControlPending, setHostControlPending] = useState(false);
    const [resetKey, setResetKey] = useState(0);

    // ------------------------------------------------------------------
    // Recording state
    // ------------------------------------------------------------------
    const [recordingDialogOpen, setRecordingDialogOpen] = useState(false);
    const [recordingConsentGiven, setRecordingConsentGiven] = useState(false);
    const [activeRecordingId, setActiveRecordingId] = useState<string | null>(
        null,
    );
    const [pendingRecordingRoom, setPendingRecordingRoom] = useState<{
        workspaceId: string;
        roomId: string;
        roomName: string;
    } | null>(null);

    const worldStartedKeyRef = useRef<string | null>(null);
    const mediaAutoJoinKeyRef = useRef<string | null>(null);
    const mediaActionRef = useRef(false);
    const handActionRef = useRef(false);
    const hostActionRef = useRef(false);

    // ------------------------------------------------------------------
    // Token / control mutations
    // ------------------------------------------------------------------
    const memberWorldMutation = useMemberWorldTokenRequest();
    const memberMediaMutation = useMemberMediaTokenRequest();
    const guestWorldMutation = useGuestWorldTokenRequest();
    const guestMediaMutation = useGuestMediaTokenRequest();
    const guestHandMutation = useGuestHandRequest();
    const hostMuteMutation = useHostMuteRequest();
    const hostScreenShareMutation = useHostScreenShareRequest();
    const hostLowerHandsMutation = useHostLowerHandsRequest();

    // ------------------------------------------------------------------
    // Recording mutations
    // ------------------------------------------------------------------
    const startRecordingMutation = useStartRecording();
    const stopRecordingMutation = useStopRecording();

    const acquireWorldToken = useCallback(async () => {
        if (kind === "guest") {
            try {
                const result = await guestWorldMutation.mutateAsync({
                    workspaceId: guestAdmitted
                        ? guestWorkspace?.id
                        : undefined,
                });
                const mapped = {
                    token: result.token,
                    url: result.url,
                    expiresAtMs: result.expiresAtMs,
                };
                guestWorldMutation.reset();
                setGuestAdmitted(true);
                setGuestWorkspace(result.workspace);
                return mapped;
            } catch (caught) {
                guestWorldMutation.reset();
                throw caught;
            }
        }

        if (!memberWorkspaceId) {
            throw new OfficeRequestError({
                code: "NO_WORKSPACE",
                message: "No workspace is available.",
            });
        }
        try {
            const result = await memberWorldMutation.mutateAsync({
                workspaceId: memberWorkspaceId,
            });
            const mapped = {
                token: result.token,
                url: result.url,
                expiresAtMs: result.expiresAtMs,
            };
            memberWorldMutation.reset();
            return mapped;
        } catch (caught) {
            memberWorldMutation.reset();
            throw caught;
        }
    }, [
        kind,
        guestAdmitted,
        guestWorkspace,
        guestWorldMutation,
        memberWorkspaceId,
        memberWorldMutation,
    ]);

    const acquireMediaToken = useCallback(
        async ({ roomId }: { roomId: string | null }) => {
            if (kind === "guest") {
                const guestWorkspaceId = guestWorkspace?.id;
                if (!guestAdmitted || !guestWorkspaceId) {
                    throw new OfficeRequestError({
                        code: "GUEST_NOT_ADMITTED",
                        message: "Guest admission is required.",
                    });
                }
                try {
                    const result = await guestMediaMutation.mutateAsync({
                        workspaceId: guestWorkspaceId,
                        roomId,
                    });
                    const mapped = {
                        token: result.token,
                        url: result.url,
                        room: result.room,
                        sources: result.sources,
                        host: result.host,
                        expiresAtMs: result.expiresAtMs,
                    };
                    guestMediaMutation.reset();
                    return mapped;
                } catch (caught) {
                    guestMediaMutation.reset();
                    throw caught;
                }
            }

            if (!memberWorkspaceId) {
                throw new OfficeRequestError({
                    code: "NO_WORKSPACE",
                    message: "No workspace is available.",
                });
            }
            try {
                const result = await memberMediaMutation.mutateAsync({
                    workspaceId: memberWorkspaceId,
                    roomId,
                });
                const mapped = {
                    token: result.token,
                    url: result.url,
                    room: result.room,
                    sources: result.sources,
                    host: result.host,
                    expiresAtMs: result.expiresAtMs,
                };
                memberMediaMutation.reset();
                return mapped;
            } catch (caught) {
                memberMediaMutation.reset();
                throw caught;
            }
        },
        [
            kind,
            guestAdmitted,
            guestWorkspace,
            guestMediaMutation,
            memberWorkspaceId,
            memberMediaMutation,
        ],
    );

    const reportError = useCallback(
        (error: OfficeActionError) => {
            if (error.code === "UNAUTHORIZED") {
                setSessionExpired(true);
            }
            toast.error(getOfficeErrorMessage(translateError, error));
        },
        [translateError],
    );

    // ------------------------------------------------------------------
    // Realtime connection managers
    // ------------------------------------------------------------------
    const handleWorldError = useCallback(
        (error: OfficeActionError) => {
            if (error.code === "GUEST_NOT_ADMITTED") {
                setGuestAdmissionAttempted(true);
                return;
            }
            reportError(error);
        },
        [reportError],
    );

    const world = useWorldConnection({
        acquireToken: acquireWorldToken,
        onError: handleWorldError,
    });

    const handleMediaError = useCallback(
        (error: OfficeActionError) => {
            reportError(error);
        },
        [reportError],
    );

    const media = useMediaConnection({
        acquireToken: acquireMediaToken,
        onError: handleMediaError,
    });

    // Stop realtime connections once the session has expired; never retry 401.
    useEffect(() => {
        if (!sessionExpired) return;
        media.disconnect();
        world.disconnect();
    }, [sessionExpired, media, world]);

    // Members enter the world automatically once bootstrap resolves.
    useEffect(() => {
        if (kind !== "member") return;
        if (!memberWorkspaceId) return;
        if (leftOffice || sessionExpired) return;
        if (worldStartedKeyRef.current === memberWorkspaceId) return;
        worldStartedKeyRef.current = memberWorkspaceId;
        void world.connect();
    }, [
        kind,
        memberWorkspaceId,
        leftOffice,
        sessionExpired,
        world,
    ]);

    const effectiveRoomId = useMemo(() => {
        if (kind === "guest") {
            return world.currentRoomId ?? null;
        }
        return world.currentRoomId ?? selectedRoomId ?? null;
    }, [kind, world.currentRoomId, selectedRoomId]);

    // Meeting-local state is keyed by the active room so it resets naturally
    // when the participant moves, without a setState-in-effect reset.
    const handRaised =
        handState.roomId === effectiveRoomId && handState.raised;
    const hostMuteState =
        hostMuteStateByRoom?.roomId === effectiveRoomId
            ? hostMuteStateByRoom.state
            : null;

    // Members invited into a meeting room join its media session after world connect.
    useEffect(() => {
        if (kind !== "member") return;
        if (leftOffice || sessionExpired) return;
        if (world.phase !== "connected") return;
        if (!selectedRoomId || !memberWorkspaceId) return;
        const key = `${memberWorkspaceId}:${selectedRoomId}`;
        if (mediaAutoJoinKeyRef.current === key) return;
        if (media.error) return;
        if (
            media.snapshot.phase !== "idle" &&
            media.snapshot.phase !== "disconnected"
        ) {
            return;
        }
        mediaAutoJoinKeyRef.current = key;
        void media.join({ roomId: selectedRoomId });
    }, [
        kind,
        leftOffice,
        sessionExpired,
        world,
        selectedRoomId,
        memberWorkspaceId,
        media,
    ]);

    // ------------------------------------------------------------------
    // Derived permissions / presentation state
    // ------------------------------------------------------------------
    const isGuest = kind === "guest";
    const guestAuthenticated =
        !isGuest || guestBootstrap?.status !== "unauthenticated";
    const canUseMedia =
        !leftOffice &&
        !sessionExpired &&
        guestAuthenticated &&
        world.phase === "connected" &&
        (isGuest
            ? guestAdmitted && Boolean(guestWorkspace)
            : Boolean(memberContext));

    const currentRoom = useMemo(() => {
        if (!effectiveRoomId || !memberWorkspace) return null;
        return (
            memberWorkspace.rooms.find((room) => room.id === effectiveRoomId) ??
            null
        );
    }, [effectiveRoomId, memberWorkspace]);

    const lobbyLabel = t("lobby");
    const meetingRoomLabel = t("meetingRoom");

    const currentRoomName = effectiveRoomId
        ? (currentRoom?.name ?? meetingRoomLabel)
        : lobbyLabel;

    const localUser = useMemo(() => {
        if (memberContext) {
            return {
                id: memberContext.user.id,
                name: memberContext.user.name || t("you"),
                role: memberContext.role,
            };
        }
        return {
            id: "guest-local",
            name: t("guest"),
            role: "guest" as const,
        };
    }, [memberContext, t]);

    const canRaiseHand =
        canUseMedia &&
        effectiveRoomId !== null &&
        (isGuest ? guestAdmitted && Boolean(guestWorkspace) : Boolean(memberContext));

    const canManageMeeting =
        !isGuest &&
        !leftOffice &&
        !sessionExpired &&
        Boolean(memberContext?.canManageMeeting) &&
        world.phase === "connected" &&
        effectiveRoomId !== null;

    // ------------------------------------------------------------------
    // Toolbar controls
    // ------------------------------------------------------------------
    const runMediaAction = useCallback(
        async (action: () => Promise<unknown>) => {
            if (mediaActionRef.current) return;
            mediaActionRef.current = true;
            setMediaActionPending(true);
            try {
                await action();
            } finally {
                mediaActionRef.current = false;
                setMediaActionPending(false);
            }
        },
        [],
    );

    const mediaBusy =
        media.snapshot.phase === "requesting_token" ||
        media.snapshot.phase === "connecting" ||
        media.snapshot.phase === "reconnecting";

    const handleToggleMic = useCallback(() => {
        if (!canUseMedia || mediaBusy) return;
        void runMediaAction(async () => {
            const targetRoomId = effectiveRoomId;
            if (
                media.snapshot.phase === "connected" &&
                media.snapshot.meetingRoomId === targetRoomId
            ) {
                await media.setMicrophoneEnabled(
                    !media.snapshot.localMicEnabled,
                );
                return;
            }
            media.clearError();
            await media.join({
                roomId: targetRoomId,
                enableMicrophone: true,
            });
        });
    }, [
        canUseMedia,
        mediaBusy,
        runMediaAction,
        effectiveRoomId,
        media,
    ]);

    const handleToggleCamera = useCallback(() => {
        if (!canUseMedia || mediaBusy) return;
        void runMediaAction(async () => {
            const targetRoomId = effectiveRoomId;
            if (
                media.snapshot.phase === "connected" &&
                media.snapshot.meetingRoomId === targetRoomId
            ) {
                await media.setCameraEnabled(!media.snapshot.localCameraEnabled);
                return;
            }
            media.clearError();
            await media.join({
                roomId: targetRoomId,
                enableCamera: true,
            });
        });
    }, [canUseMedia, mediaBusy, runMediaAction, effectiveRoomId, media]);

    const handleToggleScreenShare = useCallback(() => {
        if (!canUseMedia || mediaBusy) return;
        void runMediaAction(async () => {
            const targetRoomId = effectiveRoomId;
            if (
                media.snapshot.phase === "connected" &&
                media.snapshot.meetingRoomId === targetRoomId
            ) {
                await media.setScreenShareEnabled(
                    !media.snapshot.localScreenShareEnabled,
                );
                return;
            }
            media.clearError();
            await media.join({
                roomId: targetRoomId,
                enableScreenShare: true,
            });
        });
    }, [canUseMedia, mediaBusy, runMediaAction, effectiveRoomId, media]);

    const handleToggleHand = useCallback(() => {
        if (!canRaiseHand || handActionRef.current) return;
        const nextRaised = !handRaised;

        if (!isGuest) {
            setHandState({ roomId: effectiveRoomId, raised: nextRaised });
            return;
        }

        const guestWorkspaceId = guestWorkspace?.id;
        const roomId = effectiveRoomId;
        if (!guestWorkspaceId || !roomId) return;

        handActionRef.current = true;
        setHandPending(true);
        void (async () => {
            try {
                await guestHandMutation.mutateAsync({
                    workspaceId: guestWorkspaceId,
                    roomId,
                    raised: nextRaised,
                });
                guestHandMutation.reset();
                // The endpoint returns 204 No Content; only flip the UI after
                // the backend confirms the hand state.
                setHandState({ roomId, raised: nextRaised });
            } catch (caught) {
                guestHandMutation.reset();
                reportError(toOfficeError(caught));
            } finally {
                handActionRef.current = false;
                setHandPending(false);
            }
        })();
    }, [
        canRaiseHand,
        handRaised,
        isGuest,
        guestWorkspace,
        effectiveRoomId,
        guestHandMutation,
        reportError,
    ]);

    const applyMeetingHostState = useCallback(
        (roomId: string, result: MeetingMutePayload) => {
            setHostMuteStateByRoom({
                roomId,
                state: result,
            });
            if (result.muteAll && media.snapshot.localMicEnabled) {
                void media.setMicrophoneEnabled(false);
            }
            if (
                !result.screenShare &&
                media.snapshot.localScreenShareEnabled
            ) {
                void media.setScreenShareEnabled(false);
            }
        },
        [media],
    );

    const handleMuteParticipant = useCallback(
        (identity: string, muted: boolean) => {
            if (!canManageMeeting || hostActionRef.current) return;
            if (!memberWorkspaceId || !effectiveRoomId) return;
            const roomId = effectiveRoomId;
            hostActionRef.current = true;
            setHostControlPending(true);
            void (async () => {
                try {
                    const result = await hostMuteMutation.mutateAsync({
                        workspaceId: memberWorkspaceId,
                        roomId,
                        identity,
                        muted,
                    });
                    hostMuteMutation.reset();
                    applyMeetingHostState(roomId, result);
                    toast.success(t("hostControls.updated"));
                } catch (caught) {
                    hostMuteMutation.reset();
                    reportError(toOfficeError(caught));
                } finally {
                    hostActionRef.current = false;
                    setHostControlPending(false);
                }
            })();
        },
        [
            canManageMeeting,
            memberWorkspaceId,
            effectiveRoomId,
            hostMuteMutation,
            applyMeetingHostState,
            reportError,
            t,
        ],
    );

    const handleToggleMuteAll = useCallback(() => {
        if (!canManageMeeting || hostActionRef.current) return;
        if (!memberWorkspaceId || !effectiveRoomId) return;
        const roomId = effectiveRoomId;
        const nextMuted = !(hostMuteState?.muteAll ?? false);
        hostActionRef.current = true;
        setHostControlPending(true);
        void (async () => {
            try {
                const result = await hostMuteMutation.mutateAsync({
                    workspaceId: memberWorkspaceId,
                    roomId,
                    muted: nextMuted,
                });
                hostMuteMutation.reset();
                applyMeetingHostState(roomId, result);
                toast.success(t("hostControls.updated"));
            } catch (caught) {
                hostMuteMutation.reset();
                reportError(toOfficeError(caught));
            } finally {
                hostActionRef.current = false;
                setHostControlPending(false);
            }
        })();
    }, [
        canManageMeeting,
        memberWorkspaceId,
        effectiveRoomId,
        hostMuteState?.muteAll,
        hostMuteMutation,
        applyMeetingHostState,
        reportError,
        t,
    ]);

    // ------------------------------------------------------------------
    // Recording
    // ------------------------------------------------------------------
    const canStartOfficeRecording = useMemo(
        () =>
            !isGuest &&
            !leftOffice &&
            !sessionExpired &&
            Boolean(memberContext?.canManageMeeting) &&
            world.phase === "connected" &&
            effectiveRoomId !== null &&
            currentRoom?.recordingAllowed !== false,
        [
            isGuest,
            leftOffice,
            sessionExpired,
            memberContext?.canManageMeeting,
            world.phase,
            effectiveRoomId,
            currentRoom?.recordingAllowed,
        ],
    );

    const isOfficeRecording =
        pendingRecordingRoom !== null ||
        startRecordingMutation.isPending ||
        stopRecordingMutation.isPending;

    const handleStartOfficeRecording = useCallback(() => {
        if (!canStartOfficeRecording || !effectiveRoomId || !memberWorkspaceId) return;
        const room = currentRoom;
        if (!room) return;
        setPendingRecordingRoom({
            workspaceId: memberWorkspaceId,
            roomId: room.id,
            roomName: room.name,
        });
        setRecordingConsentGiven(false);
        setRecordingDialogOpen(true);
    }, [
        canStartOfficeRecording,
        effectiveRoomId,
        memberWorkspaceId,
        currentRoom,
    ]);

    const handleConfirmStartOfficeRecording = useCallback(async () => {
        if (!pendingRecordingRoom || !recordingConsentGiven) return;
        try {
            const result = await startRecordingMutation.startRecording({
                workspaceId: pendingRecordingRoom.workspaceId,
                roomId: pendingRecordingRoom.roomId,
            });
            setActiveRecordingId(result.id);
            setRecordingDialogOpen(false);
            setPendingRecordingRoom(null);
            setRecordingConsentGiven(false);
        } catch {
            // Error toast already shown by the hook
        }
    }, [pendingRecordingRoom, recordingConsentGiven, startRecordingMutation]);

    const handleStopOfficeRecording = useCallback(async () => {
        if (!activeRecordingId) return;
        try {
            await stopRecordingMutation.stopRecording(activeRecordingId);
            setActiveRecordingId(null);
        } catch {
            // Error toast already shown by the hook
        }
    }, [activeRecordingId, stopRecordingMutation]);

    // ------------------------------------------------------------------
    // Guest admission, leave / rejoin, retry
    // ------------------------------------------------------------------
    const checkGuestAdmission = useCallback(() => {
        if (!isGuest || leftOffice || sessionExpired) return;
        if (
            world.phase === "requesting_token" ||
            world.phase === "connecting"
        ) {
            return;
        }
        setGuestAdmissionAttempted(true);
        void world.connect();
    }, [
        isGuest,
        leftOffice,
        sessionExpired,
        world,
    ]);

    const requestLeave = useCallback(() => setLeaveConfirmOpen(true), []);
    const cancelLeave = useCallback(() => setLeaveConfirmOpen(false), []);

    const confirmLeave = useCallback(() => {
        media.disconnect();
        world.disconnect();
        setLeaveConfirmOpen(false);
        setLeftOffice(true);
        setHandState({ roomId: null, raised: false });
        setHostMuteStateByRoom(null);
        mediaAutoJoinKeyRef.current = null;
    }, [media, world]);

    const rejoin = useCallback(() => {
        if (sessionExpired) return;
        mediaAutoJoinKeyRef.current = null;
        setLeftOffice(false);
        worldStartedKeyRef.current = null;
        if (isGuest) {
            if (guestAdmitted) {
                void world.connect();
            }
            return;
        }
        if (memberWorkspaceId) {
            worldStartedKeyRef.current = memberWorkspaceId;
            void world.connect();
        }
    }, [
        sessionExpired,
        isGuest,
        guestAdmitted,
        memberWorkspaceId,
        world,
    ]);

    const retryConnection = useCallback(() => {
        if (sessionExpired || leftOffice) return;
        if (isGuest && !guestAdmitted) {
            checkGuestAdmission();
            return;
        }
        if (world.phase !== "connected") {
            void world.connect();
            return;
        }
        if (media.error) {
            media.clearError();
            void media.join({ roomId: effectiveRoomId });
        }
    }, [
        sessionExpired,
        leftOffice,
        isGuest,
        guestAdmitted,
        checkGuestAdmission,
        world,
        media,
        effectiveRoomId,
    ]);

    const resetView = useCallback(() => {
        setResetKey((current) => current + 1);
    }, []);

    // ------------------------------------------------------------------
    // Participants (real LiveKit + world presence, no mock data)
    // ------------------------------------------------------------------
    const mediaParticipants = media.snapshot.participants;

    const officeParticipants = useMemo<OfficeParticipant[]>(() => {
        const list: OfficeParticipant[] = [];
        const seen = new Set<string>();
        const localMedia = mediaParticipants.find(
            (participant) => participant.isLocal,
        );

        for (const participant of mediaParticipants) {
            seen.add(participant.identity);
            const displayName = participant.isLocal
                ? localUser?.name || participant.name || t("you")
                : participant.name;
            list.push({
                id: participant.identity,
                name: displayName,
                initials: getInitials(displayName),
                location: currentRoomName,
                avatarColor: getAvatarColor(participant.identity),
                isOnline: true,
                isLocal: participant.isLocal,
                isSpeaking: participant.isSpeaking,
                micMuted: !participant.micEnabled,
                cameraOn: participant.cameraEnabled,
            });
        }

        if (localUser && !localMedia) {
            if (!seen.has(localUser.id)) {
                seen.add(localUser.id);
                list.unshift({
                    id: localUser.id,
                    name: localUser.name || t("you"),
                    initials: getInitials(localUser.name || t("you")),
                    location: currentRoomName,
                    avatarColor: getAvatarColor(localUser.id),
                    isOnline: true,
                    isLocal: true,
                });
            }
        }

        for (const presence of world.presence) {
            if (seen.has(presence.id)) continue;
            seen.add(presence.id);
            const room = presence.roomId
                ? memberWorkspace?.rooms.find(
                      (item) => item.id === presence.roomId,
                  )
                : null;
            list.push({
                id: presence.id,
                name: presence.name,
                initials: getInitials(presence.name),
                location: presence.roomId
                    ? (room?.name ?? meetingRoomLabel)
                    : lobbyLabel,
                avatarColor: getAvatarColor(presence.id),
                isOnline: true,
                micMuted: presence.micMuted,
            });
        }

        return list;
    }, [
        mediaParticipants,
        localUser,
        world.presence,
        currentRoomName,
        memberWorkspace,
        meetingRoomLabel,
        lobbyLabel,
        t,
    ]);

    // ------------------------------------------------------------------
    // Overall office phase (never claims connected without real events)
    // ------------------------------------------------------------------
    const phase = useMemo<OfficeConnectionPhase>(() => {
        if (leftOffice) return "left";
        if (sessionExpired) return "session_expired";
        if (bootstrapQuery.isPending) return "loading";
        if (bootstrapQuery.isError) {
            return bootstrapError?.code === "UNAUTHORIZED"
                ? "session_expired"
                : "connection_error";
        }

        if (isGuest) {
            if (!guestBootstrap) return "loading";
            if (guestBootstrap.status === "unauthenticated") {
                return "session_expired";
            }
            if (!guestAdmitted) {
                // Admission/rate-limit/network error details are rendered
                // inside the guest waiting card; the guest must never enter
                // the office until a world token is actually issued.
                return "guest_waiting_admission";
            }
        } else if (!memberContext) {
            return "loading";
        }

        if (world.phase === "requesting_token") {
            return "requesting_world_token";
        }
        if (world.phase === "connecting") {
            return "connecting_world";
        }
        if (world.phase === "connected") {
            if (media.snapshot.phase === "requesting_token") {
                return "requesting_media_token";
            }
            if (media.snapshot.phase === "connecting") {
                return "connecting_livekit";
            }
            if (media.snapshot.phase === "reconnecting") {
                return "reconnecting";
            }
            if (media.snapshot.phase === "connected") {
                return "livekit_connected";
            }
            if (isGuest && guestAdmitted) {
                return "guest_admitted";
            }
            return "world_connected";
        }
        if (world.phase === "error") {
            return world.error?.code === "UNAUTHORIZED"
                ? "session_expired"
                : "connection_error";
        }
        if (isGuest && guestAdmitted) {
            return "guest_admitted";
        }
        return "connecting_world";
    }, [
        leftOffice,
        sessionExpired,
        bootstrapQuery.isPending,
        bootstrapQuery.isError,
        bootstrapError?.code,
        isGuest,
        guestBootstrap,
        guestAdmitted,
        memberContext,
        world.phase,
        world.error?.code,
        media.snapshot.phase,
    ]);

    return {
        kind,
        phase,
        role: isGuest ? ("guest" as const) : memberContext?.role ?? null,
        localUser,
        workspaceName: isGuest
            ? guestWorkspace?.name ?? null
            : memberWorkspace?.name ?? null,
        workspaceId: isGuest ? guestWorkspace?.id ?? null : memberWorkspaceId,
        workspaces: memberContext?.workspaces ?? [],
        currentRoomId: effectiveRoomId,
        currentRoomName,
        currentRoom,
        selectedRoomId,
        canManageMeeting,
        canRaiseHand,
        canUseMedia,
        resetKey,
        resetView,
        sessionExpired,
        retryConnection,
        bootstrap: {
            isPending: bootstrapQuery.isPending,
            isFetching: bootstrapQuery.isFetching,
            error: bootstrapError,
            refetch: () => {
                void bootstrapQuery.refetch();
            },
        },
        world: {
            phase: world.phase,
            error: world.error,
            retryAvailableAt: world.retryAvailableAt,
            presence: world.presence,
            retry: () => {
                void world.connect();
            },
        },
        media: {
            snapshot: media.snapshot,
            error: media.error,
            retryAvailableAt: media.retryAvailableAt,
            clearError: media.clearError,
        },
        mediaParticipants,
        participants: officeParticipants,
        hand: {
            raised: handRaised,
            pending: handPending,
            toggle: handleToggleHand,
        },
        controls: {
            mediaActionPending,
            mediaBusy,
            toggleMic: handleToggleMic,
            toggleCamera: handleToggleCamera,
            toggleScreenShare: handleToggleScreenShare,
        },
          host: {
              available: canManageMeeting,
              pending: hostControlPending,
              state: hostMuteState,
              muteAll: hostMuteState?.muteAll ?? false,
              screenShare: hostMuteState?.screenShare ?? null,
              muteParticipant: handleMuteParticipant,
              toggleMuteAll: handleToggleMuteAll,
          },
          guest: {
              workspace: guestWorkspace,
              authenticated: guestAuthenticated,
              admissionAttempted: guestAdmissionAttempted,
              checking:
                  world.phase === "requesting_token" ||
                  world.phase === "connecting",
              error: world.error,
              retryAvailableAt: world.retryAvailableAt,
              checkAdmission: checkGuestAdmission,
          },
          leave: {
              left: leftOffice,
              confirmOpen: leaveConfirmOpen,
              request: requestLeave,
              cancel: cancelLeave,
              confirm: confirmLeave,
              rejoin,
          },
          recording: {
              isPending:
                  startRecordingMutation.isPending ||
                  stopRecordingMutation.isPending,
              activeRecordingId,
              canStart: canStartOfficeRecording,
              isActive: activeRecordingId !== null,
              start: handleStartOfficeRecording,
              confirmStart: handleConfirmStartOfficeRecording,
              stop: handleStopOfficeRecording,
              dialogOpen: recordingDialogOpen,
              consentGiven: recordingConsentGiven,
              setConsentGiven: setRecordingConsentGiven,
              pendingRoom: pendingRecordingRoom,
          },
    };
}

export type VirtualOfficeController = ReturnType<typeof useVirtualOffice>;
