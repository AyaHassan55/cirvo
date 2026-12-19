import { cn } from "@/lib/utils";

import type { RoomVisualTone } from "../types";

const TONE_CLASS: Record<RoomVisualTone, string> = {
    blue: "text-dashboard-members-pending",
    violet: "text-dashboard-team-violet",
    danger: "text-dashboard-students-danger",
    cyan: "text-dashboard-team-cyan",
    amber: "text-dashboard-schedule-extra",
    green: "text-dashboard-members-active",
};

/** Isometric desk-glyph positions inside the 358×120 visual (Figma 360:21402). */
const GLYPH_POSITIONS = [
    { x: 54.92, y: 70 },
    { x: 115.94, y: 48 },
    { x: 176.97, y: 70 },
    { x: 237.99, y: 48 },
] as const;

interface RoomVisualProps {
    tone: RoomVisualTone;
}


export function RoomVisual({ tone }: RoomVisualProps) {
    return (
        <div
            aria-hidden
            className={cn(
                "relative h-[120px] w-full shrink-0 overflow-hidden",
                TONE_CLASS[tone],
            )}
        >
            <svg
                viewBox="0 0 358 120"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
                className="absolute inset-0 size-full"
            >
                <rect
                    width="358"
                    height="120"
                    fill="currentColor"
                    fillOpacity="0.18"
                />

                {GLYPH_POSITIONS.map(({ x, y }) => (
                    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                        <path
                            d="M0 10L24.41 0L48.82 10L24.41 20L0 10Z"
                            fill="currentColor"
                            fillOpacity="0.65"
                        />
                        <path
                            d="M0 10V18L24.41 28V20L0 10Z"
                            fill="currentColor"
                            fillOpacity="0.4"
                        />
                        <path
                            d="M48.82 10V18L24.41 28V20L48.82 10Z"
                            fill="currentColor"
                            fillOpacity="0.28"
                        />
                    </g>
                ))}
            </svg>
        </div>
    );
}
