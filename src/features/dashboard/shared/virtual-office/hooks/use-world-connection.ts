"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { VIRTUAL_OFFICE_CONFIG } from "../config/virtual-office.config";
import {
    openWorldTransport,
    WorldTransportUrlError,
    type WorldTransport,
} from "../realtime/world-transport";
import { parseWorldMessage } from "../realtime/world-protocol";
import type { OfficeActionError } from "../types/office-api.types";
import type {
    WorldConnectionPhase,
    WorldPresenceParticipant,
} from "../types/office-connection.types";
import { toOfficeError } from "../utils/office";

export interface WorldTokenAcquisition {
    token: string;
    url: string;
    expiresAtMs: number | null;
}

export type AcquireWorldToken = () => Promise<WorldTokenAcquisition>;

interface UseWorldConnectionOptions {
    acquireToken: AcquireWorldToken;
    onConnected?: () => void;
    onError?: (error: OfficeActionError) => void;
}

function closeCodeToError(code: number): OfficeActionError {
    if (code === 4001) {
        return {
            code: "UNAUTHORIZED",
            message: "World session expired.",
            status: 401,
        };
    }
    if (code === 4003) {
        return {
            code: "FORBIDDEN",
            message: "World access denied.",
            status: 403,
        };
    }
    return {
        code: "NETWORK_ERROR",
        message: "World connection lost.",
    };
}

export function useWorldConnection({
    acquireToken,
    onConnected,
    onError,
}: UseWorldConnectionOptions) {
    const [phase, setPhase] = useState<WorldConnectionPhase>("idle");
    const [error, setError] = useState<OfficeActionError | null>(null);
    const [retryAvailableAt, setRetryAvailableAt] = useState<number | null>(
        null,
    );
    const [presence, setPresence] = useState<WorldPresenceParticipant[]>([]);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);

    const phaseRef = useRef<WorldConnectionPhase>("idle");
    const busyRef = useRef(false);
    const attemptRef = useRef(0);
    const intentionalRef = useRef(false);
    const transportRef = useRef<WorldTransport | null>(null);
    const mountedRef = useRef(true);
    const retryAvailableRef = useRef<number | null>(null);

    const acquireRef = useRef(acquireToken);
    const onConnectedRef = useRef(onConnected);
    const onErrorRef = useRef(onError);

    useEffect(() => {
        acquireRef.current = acquireToken;
        onConnectedRef.current = onConnected;
        onErrorRef.current = onError;
    }, [acquireToken, onConnected, onError]);

    const updatePhase = useCallback((next: WorldConnectionPhase) => {
        phaseRef.current = next;
        if (mountedRef.current) {
            setPhase(next);
        }
    }, []);

    const failWith = useCallback(
        (officeError: OfficeActionError) => {
            if (officeError.code === "RATE_LIMIT" && officeError.retryAfter) {
                const until = Date.now() + officeError.retryAfter * 1000;
                retryAvailableRef.current = until;
                if (mountedRef.current) {
                    setRetryAvailableAt(until);
                }
            }
            updatePhase("error");
            if (mountedRef.current) {
                setError(officeError);
            }
            onErrorRef.current?.(officeError);
        },
        [updatePhase],
    );

    const connect = useCallback(async () => {
        if (busyRef.current) {
            return;
        }
        if (
            phaseRef.current === "connected" ||
            phaseRef.current === "connecting" ||
            phaseRef.current === "requesting_token"
        ) {
            return;
        }
        const retryAt = retryAvailableRef.current;
        if (retryAt !== null && Date.now() < retryAt) {
            return;
        }

        busyRef.current = true;
        const attempt = ++attemptRef.current;
        intentionalRef.current = false;
        if (mountedRef.current) {
            setError(null);
        }
        updatePhase("requesting_token");

        let acquisition: WorldTokenAcquisition;
        try {
            acquisition = await acquireRef.current();
        } catch (caught) {
            if (attempt === attemptRef.current) {
                busyRef.current = false;
                failWith(toOfficeError(caught));
            }
            return;
        }

        if (attempt !== attemptRef.current || intentionalRef.current) {
            return;
        }
        if (
            acquisition.expiresAtMs !== null &&
            acquisition.expiresAtMs <= Date.now()
        ) {
            busyRef.current = false;
            failWith({
                code: "TOKEN_EXPIRED",
                message: "The world token expired before connecting.",
            });
            return;
        }

        updatePhase("connecting");

        let transport: WorldTransport;
        try {
            transport = openWorldTransport({
                url: acquisition.url,
                token: acquisition.token,
                tokenQueryParam: VIRTUAL_OFFICE_CONFIG.worldTokenQueryParam,
                handlers: {
                    onOpen: () => {
                        if (
                            attempt !== attemptRef.current ||
                            intentionalRef.current
                        ) {
                            return;
                        }
                        busyRef.current = false;
                        retryAvailableRef.current = null;
                        if (mountedRef.current) {
                            setRetryAvailableAt(null);
                            setPresence([]);
                            setCurrentRoomId(null);
                        }
                        updatePhase("connected");
                        onConnectedRef.current?.();
                    },
                    onMessage: (raw) => {
                        if (
                            attempt !== attemptRef.current ||
                            intentionalRef.current
                        ) {
                            return;
                        }
                        const event = parseWorldMessage(raw);
                        if (!event) {
                            return;
                        }
                        if (event.type === "presence_snapshot") {
                            setPresence(event.participants);
                            return;
                        }
                        if (event.type === "participant_left") {
                            setPresence((current) =>
                                current.filter(
                                    (item) => item.id !== event.id,
                                ),
                            );
                            return;
                        }
                        if (event.type === "self_room") {
                            setCurrentRoomId(event.roomId);
                            return;
                        }
                        setPresence((current) => {
                            const exists = current.some(
                                (item) =>
                                    item.id === event.participant.id,
                            );
                            if (exists) {
                                return current.map((item) =>
                                    item.id === event.participant.id
                                        ? event.participant
                                        : item,
                                );
                            }
                            return [...current, event.participant];
                        });
                    },
                    onClose: (code) => {
                        if (
                            attempt !== attemptRef.current ||
                            intentionalRef.current
                        ) {
                            return;
                        }
                        transportRef.current = null;
                        busyRef.current = false;
                        if (mountedRef.current) {
                            setPresence([]);
                            setCurrentRoomId(null);
                        }
                        failWith(closeCodeToError(code));
                    },
                    onError: () => {
                        // WebSocket errors are always followed by `close`; the
                        // close handler performs the single safe failure path.
                    },
                },
            });
        } catch (caught) {
            busyRef.current = false;
            if (attempt === attemptRef.current) {
                failWith(
                    caught instanceof WorldTransportUrlError
                        ? {
                              code: "INVALID_RESPONSE",
                              message: "Invalid world connection URL.",
                          }
                        : toOfficeError(caught),
                );
            }
            return;
        }

        if (attempt !== attemptRef.current || intentionalRef.current) {
            transport.close();
            return;
        }
        transportRef.current = transport;
    }, [failWith, updatePhase]);

    const disconnect = useCallback(() => {
        intentionalRef.current = true;
        attemptRef.current += 1;
        busyRef.current = false;
        transportRef.current?.close();
        transportRef.current = null;
        phaseRef.current = "disconnected";
        retryAvailableRef.current = null;
        if (mountedRef.current) {
            setPhase("disconnected");
            setError(null);
            setRetryAvailableAt(null);
            setPresence([]);
            setCurrentRoomId(null);
        }
    }, []);

    const clearError = useCallback(() => {
        if (mountedRef.current && phaseRef.current === "error") {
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
            transportRef.current?.close();
            transportRef.current = null;
        };
    }, []);

    return {
        phase,
        error,
        retryAvailableAt,
        presence,
        currentRoomId,
        connect,
        disconnect,
        clearError,
    };
}
