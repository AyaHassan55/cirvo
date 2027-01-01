import { DoorOpen, Hash, MessageCircle, Users, UsersRound } from "lucide-react";

import type { ConversationKind } from "../types";

interface ConversationKindIconProps {
    kind: ConversationKind;
    className?: string;
}

/**
 * Maps backend conversation kinds to icons. Direct conversations use the
 * participant avatar instead; this is used for channel-style conversations.
 */
export function ConversationKindIcon({
    kind,
    className,
}: ConversationKindIconProps) {
    const Icon =
        kind === "mentors"
            ? Users
            : kind === "team"
              ? UsersRound
              : kind === "room"
                ? DoorOpen
                : kind === "direct"
                  ? MessageCircle
                  : Hash;

    return <Icon aria-hidden className={className} />;
}
