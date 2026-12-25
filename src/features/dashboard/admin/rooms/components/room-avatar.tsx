import { cn } from "@/lib/utils";

import type { RoomAvatar as RoomAvatarData, RoomAvatarTone } from "../types";

const TONE_CLASS: Record<RoomAvatarTone, string> = {
    navy: "bg-info-600",
    pink: "bg-dashboard-schedule-office",
    green: "bg-success-500",
    red: "bg-error-500",
    amber: "bg-dashboard-schedule-extra",
    blue: "bg-dashboard-members-pending",
    cyan: "bg-dashboard-avatar-cyan",
    violet: "bg-dashboard-avatar-violet",
    brown: "bg-warning-500",
    teal: "bg-secondary",
};

interface RoomAvatarProps {
    avatar: RoomAvatarData;
    className?: string;
}


export function RoomAvatar({ avatar, className }: RoomAvatarProps) {
    return (
        <span
            className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full border-2 border-white font-inter text-[9.88px] leading-none  text-white",
                TONE_CLASS[avatar.tone],
                className,
            )}
        >
            {avatar.initials}
        </span>
    );
}
