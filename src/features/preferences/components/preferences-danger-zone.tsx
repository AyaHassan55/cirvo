import { Button } from "@/components/ui/button";

import type { PreferencesDangerZone as PreferencesDangerZoneData } from "../types";

interface PreferencesDangerZoneProps {
    dangerZone: PreferencesDangerZoneData;
}

/**
 * Full-width destructive card (Figma 360:18723): 1px `error-600`
 * border, Readex Pro consequence lines and an outline action button
 * aligned to the end on desktop, stacked below `sm`.
 */
export function PreferencesDangerZone({
    dangerZone,
}: PreferencesDangerZoneProps) {
    return (
        <section className="flex flex-col gap-3.5 rounded-[14px] border border-error-600 bg-white p-5">
            <h2 className="font-inter text-16 font-semibold leading-5.5 text-gray-950">
                {dangerZone.title}
            </h2>

            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="font-readex text-14 leading-[22px] text-[#0C1233]">
                        {dangerZone.message}
                    </p>
                    <p className="font-readex text-14 leading-[22px] text-text-muted">
                        {dangerZone.note}
                    </p>
                </div>

                <Button
                    type="button"
                    variant="outline"
                    onClick={dangerZone.onAction}
                    className="h-10 min-w-[130px] rounded-lg px-4 font-pjs text-14 font-semibold text-gray-400"
                >
                    {dangerZone.actionLabel}
                </Button>
            </div>
        </section>
    );
}
