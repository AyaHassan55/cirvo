import { ROOMS } from "../data/rooms-data";
import { RoomCard } from "./room-card";

export function RoomsGrid() {
    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {ROOMS.map((room) => (
                <RoomCard key={room.id} room={room} />
            ))}
        </div>
    );
}
