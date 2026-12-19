import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import type { RoomAccessStatus } from "../types";

const STATUS_CLASS: Record<RoomAccessStatus, string> = {
    public: "bg-success-50 text-success-500 ",
    private: "bg-error-50 text-error-500",
    membersOnly: "bg-info-50 text-dashboard-members-pending",
    guestsAllowed: "bg-warning-50 text-warning-500",
};

const DOT_CLASS: Record<RoomAccessStatus, string> = {
    public: "bg-dashboard-members-active",
    private: "bg-dashboard-students-danger",
    membersOnly: "bg-dashboard-members-pending",
    guestsAllowed: "bg-dashboard-students-warning",
};

const STATUS_LABEL_KEY: Record<RoomAccessStatus, string> = {
    public: "status.public",
    private: "status.private",
    membersOnly: "status.membersOnly",
    guestsAllowed: "status.guestsAllowed",
};

interface RoomAccessPillProps {
    status: RoomAccessStatus;
}


export async function RoomAccessPill({ status }: RoomAccessPillProps) {
    const t = await getTranslations("dashboardAdminRooms");

    return (
        <span
            className={cn(
                "inline-flex h-6 w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-inter text-xs leading-[1.55px]",
                STATUS_CLASS[status],
            )}
        >
            <span
                aria-hidden
                className={cn("size-1.5 shrink-0 rounded-full  ", DOT_CLASS[status])}
            />
            {t(STATUS_LABEL_KEY[status])}
        </span>
    );
}
