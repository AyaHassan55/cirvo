import { cn } from "@/lib/utils";

import type { OverviewPanelModel } from "../config/types";
import { OverviewBannerAction } from "./overview-banner-action";
import {
    OverviewSessionRow,
    OverviewPersonRow,
    OverviewRecordingRow,
    OverviewNoteLines,
} from "./overview-rows";

/** Panel shell geometry (radius/border/padding differ per Figma frame). */
const VARIANT_PANEL_CLASS = {
    mentor: "rounded-2xl border border-gray-300 bg-white",
    student: "rounded-24 border border-[#DDE3F2] dark:border-dashboard-border bg-white",
} as const;

interface OverviewPanelProps {
    panel: OverviewPanelModel;
    variant: "mentor" | "student";
    /** Inline height override (Mentor 214/286, Student 247). */
    height: number;
}

/**
 * One dashboard panel: header row (title + optional ghost action) and one of
 * four content shapes. Radius/border/padding come from the variant.
 */
export function OverviewPanel({ panel, variant, height }: OverviewPanelProps) {
    const isStudent = variant === "student";

    return (
        <section
            style={{ height }}
            className={cn(
                "flex h-full flex-col overflow-hidden",
                VARIANT_PANEL_CLASS[variant],
                isStudent ? "px-5 pt-5" : "px-5 pt-4",
            )}
        >
            <header
                className={cn(
                    "flex shrink-0 items-center justify-between",
                    isStudent ? "h-10" : "h-12.5",
                )}
            >
                <h3
                    className={cn(
                        "text-gray-950",
                        isStudent
                            ? "font-readex text-16 font-semibold leading-5"
                            : "font-pjs text-16 font-bold leading-5",
                    )}
                >
                    {panel.title}
                </h3>
                {panel.action && <OverviewBannerAction {...panel.action} />}
            </header>

            <div className="min-h-0 flex-1 pt-4">
                {panel.content.kind === "session-list" && (
                    <OverviewSessionRow
                        rows={panel.content.rows}
                        variant={variant}
                    />
                )}
                {panel.content.kind === "people-list" && (
                    <OverviewPersonRow rows={panel.content.rows} />
                )}
                {panel.content.kind === "recordings" && (
                    <OverviewRecordingRow
                        rows={panel.content.rows}
                        variant={variant}
                    />
                )}
                {panel.content.kind === "mentor-note" && (
                    <OverviewNoteLines lines={panel.content.lines} />
                )}
            </div>
        </section>
    );
}
