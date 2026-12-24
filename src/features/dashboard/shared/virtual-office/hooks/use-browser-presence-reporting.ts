"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type { PresenceAction } from "../types/office-api.types";
import { toOfficeError } from "../utils/office";
import {
    getOfficeErrorMessage,
    type OfficeTranslate,
} from "../utils/office-messages";
import { usePresenceReportRequest } from "./use-organization-presence";

interface UseBrowserPresenceReportingOptions {
    /**
     * Only enable for browser flows that run outside the Virtual Office view.
     * The world server owns presence while the office is open, so this hook
     * must never be mounted by the office scene itself.
     */
    enabled: boolean;
    /** Whether the member is currently on a break. */
    onBreak?: boolean;
}

function createConnectionId(): string {
    if (typeof globalThis.crypto?.randomUUID === "function") {
        return `browser-${globalThis.crypto.randomUUID()}`;
    }
    return `browser-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

interface BrowserPresenceSession {
    active: boolean;
    joined: boolean;
    onBreak: boolean;
    leaving: boolean;
    heartbeatSeconds: number;
    heartbeatTimer: number | null;
}

export function useBrowserPresenceReporting({
    enabled,
    onBreak = false,
}: UseBrowserPresenceReportingOptions): void {
    const t = useTranslations("dashboardCommon.virtualOffice");
    const mutation = usePresenceReportRequest();
    const mutateAsyncRef = useRef(mutation.mutateAsync);
    const translateRef = useRef(t);
    const breakControllerRef = useRef<((value: boolean) => void) | null>(null);
    const [connectionId] = useState(createConnectionId);

    useEffect(() => {
        mutateAsyncRef.current = mutation.mutateAsync;
        translateRef.current = t;
    }, [mutation.mutateAsync, t]);

    useEffect(() => {
        if (!enabled) return;

        const session: BrowserPresenceSession = {
            active: true,
            joined: false,
            onBreak: false,
            leaving: false,
            heartbeatSeconds: 30,
            heartbeatTimer: null,
        };
        let queue: Promise<void> = Promise.resolve();

        const clearHeartbeat = () => {
            if (session.heartbeatTimer !== null) {
                window.clearTimeout(session.heartbeatTimer);
                session.heartbeatTimer = null;
            }
        };

        const scheduleHeartbeat = () => {
            clearHeartbeat();
            if (
                !session.active ||
                !session.joined ||
                session.onBreak ||
                session.leaving
            ) {
                return;
            }
            const delay = Math.max(1, session.heartbeatSeconds) * 1000;
            session.heartbeatTimer = window.setTimeout(() => {
                session.heartbeatTimer = null;
                void send("heartbeat");
            }, delay);
        };

        const send = (action: PresenceAction): Promise<void> => {
            queue = queue
                .then(async () => {
                    if (session.leaving && action !== "leave") return;
                    if (action === "leave") {
                        if (session.leaving) return;
                        session.leaving = true;
                        session.active = false;
                        session.joined = false;
                        clearHeartbeat();
                    } else if (!session.active) {
                        return;
                    }
                    if (
                        (action === "break_start" ||
                            action === "break_end" ||
                            action === "heartbeat") &&
                        !session.joined
                    ) {
                        return;
                    }

                    try {
                        const result = await mutateAsyncRef.current({
                            connectionId,
                            action,
                        });
                        if (action === "join") {
                            session.joined = true;
                        }
                        if (
                            action === "join" ||
                            action === "heartbeat" ||
                            action === "break_end"
                        ) {
                            session.heartbeatSeconds =
                                result.heartbeatSeconds;
                            scheduleHeartbeat();
                        }
                    } catch (caught) {
                        const translate =
                            translateRef.current as unknown as OfficeTranslate;
                        toast.error(
                            getOfficeErrorMessage(
                                translate,
                                toOfficeError(caught),
                            ),
                        );
                    }
                })
                .catch(() => undefined);
            return queue;
        };

        const handlePageHide = () => {
            void send("leave");
        };

        window.addEventListener("pagehide", handlePageHide);
        void send("join");

        breakControllerRef.current = (value: boolean) => {
            if (!session.active || session.leaving) return;
            if (session.onBreak === value) return;
            session.onBreak = value;
            if (value) {
                clearHeartbeat();
                void send("break_start");
            } else {
                void send("break_end");
            }
        };

        return () => {
            window.removeEventListener("pagehide", handlePageHide);
            breakControllerRef.current = null;
            void send("leave");
        };
    }, [connectionId, enabled]);

    useEffect(() => {
        if (!enabled) return;
        breakControllerRef.current?.(onBreak);
    }, [enabled, onBreak]);
}
