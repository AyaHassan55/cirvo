import type {
    RoomBounds,
    RoomPrivacy,
    WorkspaceMap,
} from "../types";

export interface WorkspaceMapPreviewRoom {
    id: string;
    name: string;
    privacy: RoomPrivacy;
    guestsAllowed: boolean;
    bounds: RoomBounds;
    outsideMap?: boolean;
}

interface WorkspaceMapPreviewProps {
    map: WorkspaceMap;
    rooms?: WorkspaceMapPreviewRoom[];
    label: string;
    spawnLabel: string;
    className?: string;
}

const ROOM_STROKE = {
    public: "#2F8BFF",
    private: "#EF4444",
    membersOnly: "#6366F1",
    guestsAllowed: "#F59E0B",
    outside: "#DC2626",
} as const;

function getStatusColor(room: WorkspaceMapPreviewRoom): string {
    if (room.outsideMap) return ROOM_STROKE.outside;
    if (room.privacy === "private") return ROOM_STROKE.private;
    if (room.privacy === "members_only") return ROOM_STROKE.membersOnly;
    return room.guestsAllowed ? ROOM_STROKE.guestsAllowed : ROOM_STROKE.public;
}

export function WorkspaceMapPreview({
    map,
    rooms = [],
    label,
    spawnLabel,
    className = "",
}: WorkspaceMapPreviewProps) {
    const fontSize = Math.max(map.width, map.height) * 0.022;
    const spawnRadius = Math.max(map.width, map.height) * 0.012;

    return (
        <div
            className={`overflow-hidden rounded-[14px] border border-dashboard-members-border bg-[#f7f9fe] p-3 dark:bg-muted/30 ${className}`.trim()}
        >
            <svg
                role="img"
                aria-label={label}
                viewBox={`0 0 ${map.width} ${map.height}`}
                preserveAspectRatio="xMidYMid meet"
                className="block h-auto max-h-[340px] w-full rounded-lg"
            >
                <rect
                    x={0}
                    y={0}
                    width={map.width}
                    height={map.height}
                    fill="var(--card)"
                    stroke="#D8DEE9"
                    strokeWidth={Math.max(map.width, map.height) * 0.002}
                />

                {map.obstacles.map((obstacle, index) => (
                    <rect
                        key={`obstacle-${index}-${obstacle.x}-${obstacle.y}`}
                        x={obstacle.x}
                        y={obstacle.y}
                        width={obstacle.w}
                        height={obstacle.h}
                        rx={Math.min(obstacle.w, obstacle.h) * 0.08}
                        fill="#94A3B8"
                        fillOpacity={0.55}
                    />
                ))}

                {map.furniture.map((item, index) => {
                    const transform = item.rotated
                        ? `rotate(90 ${item.x + item.w / 2} ${item.y + item.h / 2})`
                        : undefined;
                    return (
                        <rect
                            key={`furniture-${index}-${item.kind}-${item.x}-${item.y}`}
                            x={item.x}
                            y={item.y}
                            width={item.w}
                            height={item.h}
                            rx={Math.min(item.w, item.h) * 0.12}
                            fill={
                                item.solid ? "#6366F1" : "rgba(99,102,241,0.35)"
                            }
                            stroke="#6366F1"
                            strokeWidth={
                                Math.max(map.width, map.height) * 0.0015
                            }
                            transform={transform}
                        />
                    );
                })}

                {rooms.map((room) => {
                    const color = getStatusColor(room);
                    return (
                        <g key={room.id}>
                            <rect
                                x={room.bounds.x}
                                y={room.bounds.y}
                                width={room.bounds.w}
                                height={room.bounds.h}
                                rx={Math.min(room.bounds.w, room.bounds.h) * 0.06}
                                fill={color}
                                fillOpacity={room.outsideMap ? 0.12 : 0.18}
                                stroke={color}
                                strokeDasharray={
                                    room.outsideMap ? "6 4" : undefined
                                }
                                strokeWidth={
                                    Math.max(map.width, map.height) * 0.0025
                                }
                            />
                            <text
                                x={room.bounds.x + room.bounds.w / 2}
                                y={room.bounds.y + room.bounds.h / 2}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill="var(--foreground)"
                                fontSize={fontSize}
                                fontWeight={600}
                            >
                                {room.name}
                            </text>
                        </g>
                    );
                })}

                <g>
                    <title>{spawnLabel}</title>
                    <circle
                        cx={map.spawn.x}
                        cy={map.spawn.y}
                        r={spawnRadius}
                        fill="#10B981"
                        stroke="#FFFFFF"
                        strokeWidth={spawnRadius * 0.35}
                    />
                    <circle
                        cx={map.spawn.x}
                        cy={map.spawn.y}
                        r={spawnRadius * 0.38}
                        fill="#FFFFFF"
                    />
                </g>
            </svg>
        </div>
    );
}
