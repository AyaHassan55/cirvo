import type { AccessLink } from "../types";

export const ACCESS_LINKS: AccessLink[] = [
    {
        id: "1",
        link: "cirvo.app/w/masar-hq",
        type: "privateSpace",
        destination: "masarHQ",
        expires: "never",
        usage: "—",
        status: "active",
    },
    {
        id: "2",
        link: "cirvo.app/g/open-day",
        type: "publicGuest",
        destination: "guestBooth",
        expires: "dec8",
        usage: "7 / 20",
        status: "active",
    },
    {
        id: "3",
        link: "cirvo.app/i/8f2k...",
        type: "memberInvite",
        destination: "backendTeam",
        expires: "dec5",
        usage: "0 / 1",
        status: "active",
    },
    {
        id: "4",
        link: "cirvo.app/p/x91...",
        type: "passwordless",
        destination: "studioA",
        expires: "fifteenMinutes",
        usage: "1 / 1",
        status: "used",
    },
    {
        id: "5",
        link: "cirvo.app/g/nov-demo",
        type: "publicGuest",
        destination: "reception",
        expires: "nov28",
        usage: "20 / 20",
        status: "expired",
    },
];

export const ACCESS_LINKS_STATS = {
    activeLinks: 3,
    guestsThisMonth: 27,
    revokedLinks: 4,
};