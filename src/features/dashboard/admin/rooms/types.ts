export type RoomAccessStatus =
    | "public"
    | "private"
    | "membersOnly"
    | "guestsAllowed";

/** Tint used by the decorative room visual header. */
export type RoomVisualTone =
    | "blue"
    | "violet"
    | "danger"
    | "cyan"
    | "amber"
    | "green";

export type RoomAvatarTone =
    | "navy"
    | "pink"
    | "green"
    | "red"
    | "amber"
    | "blue"
    | "cyan"
    | "violet"
    | "brown"
    | "teal";

export interface RoomAvatar {
    initials: string;
    tone: RoomAvatarTone;
}

export interface RoomCard {
    id: string;
    name: string;
    visualTone: RoomVisualTone;
    status: RoomAccessStatus;
    insideCount: number;
    avatars: RoomAvatar[];
}
