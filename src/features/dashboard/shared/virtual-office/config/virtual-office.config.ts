export const VIRTUAL_OFFICE_CONFIG = {
    /**
     * Isolated until the guest session cookie/contract is confirmed by backend.
     * The value is treated as an opaque guest session credential and forwarded
     * as an Authorization bearer token to `/guest/*` endpoints.
     */
    guestSessionCookieName: "cirvo_guest_session",
    /**
     * World transport handshake is isolated in the realtime layer. This query
     * parameter is the single place to change if the backend expects another
     * handshake name.
     */
    worldTokenQueryParam: "token",
} as const;

export const OFFICE_MEMBER_ROLES = ["admin", "mentor", "student"] as const;

export const OFFICE_HOST_ROLES = ["admin", "mentor"] as const;
