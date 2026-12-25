"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { RoomResource } from "../types";
import {
    getRoomAccessStatus,
    getRoomMemberAvatars,
    getRoomVisualTone,
} from "../utils/workspaces";
import { RoomAccessPill } from "./room-access-pill";
import { RoomAvatar } from "./room-avatar";
import { RoomVisual } from "./room-visual";

const CARD_BUTTON_CLASS =
    "h-10 rounded-[8px] border-gray-300 bg-card px-4 font-manrope text-lg font-medium leading-[28px] text-gray-400";

interface RoomCardProps {
    room: RoomResource;
    index: number;
    isAdmin: boolean;
    onGoToRoom: () => void;
    onAccessRules: () => void;
    onDelete: () => void;
}

export function RoomCard({
    room,
    index,
    isAdmin,
    onGoToRoom,
    onAccessRules,
    onDelete,
}: RoomCardProps) {
    const t = useTranslations("dashboardAdminRooms");

    const status = getRoomAccessStatus(room);
    const tone = getRoomVisualTone(index);
    const avatars = getRoomMemberAvatars(room.members);
    const extraMembers = Math.max(0, room.members.length - avatars.length);

    return (
        <article className="flex min-h-74 flex-col gap-3 overflow-hidden rounded-24 border border-dashboard-students-border bg-card pb-4.5">
            <div className="relative">
                <RoomVisual tone={tone} />
                {isAdmin ? (
                    <Button
                        type="button"
                        variant="destructive"
                        size="icon-sm"
                        aria-label={t("rooms.delete")}
                        onClick={onDelete}
                        className="absolute inset-e-3 top-3 rounded-full bg-white/90 shadow-sm hover:bg-white dark:bg-card/90 dark:hover:bg-card"
                    >
                        <Trash2 aria-hidden className="size-4" />
                    </Button>
                ) : null}
            </div>

            <div className="flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                    <h2 className="font-inter text-16 leading-5.5 font-semibold text-gray-950">
                        {room.name}
                    </h2>
                    {isAdmin ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={t("rooms.edit")}
                            onClick={onAccessRules}
                        >
                            <Pencil aria-hidden className="size-4" />
                        </Button>
                    ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <RoomAccessPill status={status} />

                    <span className="font-inter text-14 leading-5 text-gray-400">
                        {t("rooms.membersCount", {
                            count: room.members.length,
                        })}
                    </span>

                    {avatars.length > 0 ? (
                        <div className="flex items-center">
                            {avatars.map((avatar, avatarIndex) => (
                                <RoomAvatar
                                    key={`${avatar.initials}-${avatarIndex}`}
                                    avatar={avatar}
                                    className={
                                        avatarIndex > 0 ? "-ms-2" : undefined
                                    }
                                />
                            ))}
                            {extraMembers > 0 ? (
                                <span className="-ms-2 grid size-7 place-items-center rounded-full border-2 border-white bg-gray-200 font-inter text-[10px] font-semibold leading-none text-gray-600">
                                    +{extraMembers}
                                </span>
                            ) : null}
                        </div>
                    ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onGoToRoom}
                        className={cn(CARD_BUTTON_CLASS, "min-w-30.75")}
                    >
                        {t("actions.goToRoom")}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onAccessRules}
                        className={cn(CARD_BUTTON_CLASS, "min-w-34.75")}
                    >
                        {t("actions.accessRules")}
                    </Button>
                </div>
            </div>
        </article>
    );
}
