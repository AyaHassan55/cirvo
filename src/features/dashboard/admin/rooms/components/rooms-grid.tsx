"use client";

import type { RoomResource } from "../types";
import { RoomCard } from "./room-card";

interface RoomsGridProps {
    rooms: RoomResource[];
    isAdmin: boolean;
    onGoToRoom: (room: RoomResource) => void;
    onAccessRules: (room: RoomResource) => void;
    onDeleteRoom: (room: RoomResource) => void;
}

export function RoomsGrid({
    rooms,
    isAdmin,
    onGoToRoom,
    onAccessRules,
    onDeleteRoom,
}: RoomsGridProps) {
    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {rooms.map((room, index) => (
                <RoomCard
                    key={room.id}
                    room={room}
                    index={index}
                    isAdmin={isAdmin}
                    onGoToRoom={() => onGoToRoom(room)}
                    onAccessRules={() => onAccessRules(room)}
                    onDelete={() => onDeleteRoom(room)}
                />
            ))}
        </div>
    );
}
