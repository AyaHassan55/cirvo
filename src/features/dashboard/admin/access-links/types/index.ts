export type AccessLinkStatus =
    | "active"
    | "used"
    | "expired"
    | "revoked";

export interface AccessLink {
    id: string;
    link: string;
    type: string;
    destination: string;
    expires: string;
    usage: string;
    status: AccessLinkStatus;
}