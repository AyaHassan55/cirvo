
import type { ChatMessage, Conversation } from "../types";

export const MOCK_CONVERSATIONS: Conversation[] = [
    {
        id: "general",
        type: "channel",
        name: "general",
        nameKey: "mock.channels.general",
    },
    {
        id: "frontend",
        type: "channel",
        name: "frontend",
        nameKey: "mock.channels.frontend",
    },
    {
        id: "mentors",
        type: "channel",
        name: "mentors",
        nameKey: "mock.channels.mentors",
    },
    {
        id: "laila",
        type: "direct",
        name: "Laila Mansour",
        initials: "LM",
        avatarClassName: "bg-amber-500",
    },
    {
        id: "sara",
        type: "direct",
        name: "Sara Nabil",
        initials: "SN",
        avatarClassName: "bg-blue-500",
    },
];

export const MOCK_MESSAGES: Record<string, ChatMessage[]> = {
    general: [
        {
            id: "message-1",
            sender: "Omar Haddad",
            initials: "OH",
            time: "18:01",
            textKey: "mock.messages.general1",
            isOwn: false,
            avatarClassName: "bg-purple-500",
        },
        {
            id: "message-2",
            sender: "Sara Nabil",
            initials: "SN",
            time: "18:03",
            textKey: "mock.messages.general2",
            isOwn: false,
            avatarClassName: "bg-blue-500",
        },
        {
            id: "message-3",
            sender: "Laila Mansour",
            initials: "LM",
            time: "18:10",
            textKey: "mock.messages.general3",
            isOwn: false,
            avatarClassName: "bg-pink-500",
        },
        {
            id: "message-4",
            sender: "You",
            initials: "Y",
            time: "18:12",
            textKey: "mock.messages.general4",
            isOwn: true,
        },
    ],
    frontend: [],
    mentors: [],
    laila: [],
    sara: [],
};
