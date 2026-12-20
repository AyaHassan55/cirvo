import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { RoomCard as RoomCardData } from "../types";
import { RoomAccessPill } from "./room-access-pill";
import { RoomAvatar } from "./room-avatar";
import { RoomVisual } from "./room-visual";

const CARD_BUTTON_CLASS =
    "h-10 rounded-[8px] border-gray-300 bg-card px-4 font-manrope text-lg font-medium leading-[28px] text-gray-400";

interface RoomCardProps {
    room: RoomCardData;
}
export async function RoomCard({ room }: RoomCardProps) {
    const t = await getTranslations("dashboardAdminRooms");

    return (
        <article className="flex min-h-[296px] flex-col gap-3 overflow-hidden rounded-[24px] border border-dashboard-students-border bg-card pb-[18px]">
            <RoomVisual tone={room.visualTone} />

            <div className="flex flex-col gap-3 p-4">
                <h2 className="font-inter text-16 leading-5.5 font-semibold text-gray-950">
                    {room.name}
                </h2>

                <div className="flex flex-wrap items-center gap-2.5">
                    <RoomAccessPill status={room.status} />

                    <span className="font-inter text-14 leading-5 text-gray-400">
                        {t("inside", { count: room.insideCount })}
                    </span>

                    {room.avatars.length > 0 && (
                        <div className="flex items-center">
                            {room.avatars.map((avatar, index) => (
                                <RoomAvatar
                                    key={`${avatar.initials}-${index}`}
                                    avatar={avatar}
                                    className={index > 0 ? "-ms-2" : undefined}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        className={cn(CARD_BUTTON_CLASS, "min-w-30.75")}
                    >
                        {t("actions.goToRoom")}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        className={cn(CARD_BUTTON_CLASS, "min-w-34.75")}
                    >
                        {t("actions.accessRules")}
                    </Button>
                </div>
            </div>
        </article>
    );
}
