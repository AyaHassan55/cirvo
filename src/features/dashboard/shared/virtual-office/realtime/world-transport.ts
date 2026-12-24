export interface WorldTransportHandlers {
    onOpen: () => void;
    onMessage: (raw: string) => void;
    onClose: (code: number, wasClean: boolean) => void;
    onError: () => void;
}

export interface WorldTransport {
    close: () => void;
}

export class WorldTransportUrlError extends Error {
    constructor() {
        super("Unsupported world transport URL.");
        this.name = "WorldTransportUrlError";
    }
}

function resolveSocketUrl(
    rawUrl: string,
    token: string,
    tokenQueryParam: string,
): string {
    let parsed: URL;
    try {
        parsed = new URL(rawUrl);
    } catch {
        throw new WorldTransportUrlError();
    }

    if (parsed.protocol === "http:") {
        parsed.protocol = "ws:";
    } else if (parsed.protocol === "https:") {
        parsed.protocol = "wss:";
    } else if (parsed.protocol !== "ws:" && parsed.protocol !== "wss:") {
        throw new WorldTransportUrlError();
    }

    parsed.searchParams.set(tokenQueryParam, token);
    return parsed.toString();
}

/**
 * Opens the world WebSocket. The token is only passed to the transport and is
 * never logged or stored. Handshake placement is isolated in config.
 */
export function openWorldTransport(options: {
    url: string;
    token: string;
    tokenQueryParam: string;
    handlers: WorldTransportHandlers;
}): WorldTransport {
    const socketUrl = resolveSocketUrl(
        options.url,
        options.token,
        options.tokenQueryParam,
    );

    let closedIntentionally = false;
    let socket: WebSocket;

    try {
        socket = new WebSocket(socketUrl);
    } catch {
        throw new WorldTransportUrlError();
    }

    socket.onopen = () => {
        if (!closedIntentionally) {
            options.handlers.onOpen();
        }
    };
    socket.onmessage = (event) => {
        if (closedIntentionally) return;
        if (typeof event.data === "string") {
            options.handlers.onMessage(event.data);
        }
    };
    socket.onerror = () => {
        if (!closedIntentionally) {
            options.handlers.onError();
        }
    };
    socket.onclose = (event) => {
        if (!closedIntentionally) {
            options.handlers.onClose(event.code, event.wasClean);
        }
    };

    return {
        close: () => {
            closedIntentionally = true;
            socket.onopen = null;
            socket.onmessage = null;
            socket.onerror = null;
            socket.onclose = null;
            if (
                socket.readyState === WebSocket.OPEN ||
                socket.readyState === WebSocket.CONNECTING
            ) {
                socket.close(1000, "client_disconnect");
            }
        },
    };
}
