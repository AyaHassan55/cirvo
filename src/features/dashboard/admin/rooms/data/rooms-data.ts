import type { RoomCard } from "../types";

/**
 * Admin · Rooms page mock data (Figma 360:21387).
 * Cards are listed in DOM order: row 1 then row 2, left-to-right in LTR.
 */
export const ROOMS: readonly RoomCard[] = [
    {
        id: "reception",
        name: "Reception",
        visualTone: "blue",
        status: "public",
        insideCount: 3,
        avatars: [
            { initials: "YK", tone: "blue" },
            { initials: "SN", tone: "cyan" },
            { initials: "OH", tone: "violet" },
        ],
    },
    {
        id: "studio-a",
        name: "Studio A",
        visualTone: "violet",
        status: "public",
        insideCount: 4,
        avatars: [
            { initials: "HF", tone: "pink" },
            { initials: "NH", tone: "green" },
            { initials: "KS", tone: "red" },
            { initials: "LM", tone: "amber" },
        ],
    },
    {
        id: "focus-room",
        name: "Focus room",
        visualTone: "danger",
        status: "private",
        insideCount: 1,
        avatars: [{ initials: "MT", tone: "navy" }],
    },
    {
        id: "lounge",
        name: "Lounge",
        visualTone: "cyan",
        status: "public",
        insideCount: 2,
        avatars: [
            { initials: "FA", tone: "brown" },
            { initials: "AS", tone: "teal" },
        ],
    },
    {
        id: "mentor-desks",
        name: "Mentor desks",
        visualTone: "amber",
        status: "membersOnly",
        insideCount: 3,
        avatars: [
            { initials: "HF", tone: "pink" },
            { initials: "LM", tone: "amber" },
            { initials: "OH", tone: "violet" },
        ],
    },
    {
        id: "guest-booth",
        name: "Guest booth",
        visualTone: "green",
        status: "guestsAllowed",
        insideCount: 0,
        avatars: [],
    },
];
