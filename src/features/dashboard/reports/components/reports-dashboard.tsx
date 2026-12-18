"use client";

import { useState } from "react";

import { PunctualityTrendCard } from "./punctuality-trend-card";
import { ReportsControls } from "./reports-controls";
import { ScheduledHoursCard } from "./scheduled-hours-card";
import type { ReportRange } from "../types";

/**
 * Client half of the Reports page: the range state lives here so the
 * segmented control drives both charts. Returns a fragment — the page's
 * `gap-6` column lays the controls row and the charts row out like Figma.
 */
export function ReportsDashboard() {
    const [range, setRange] = useState<ReportRange>("monthly");

    return (
        <>
            <ReportsControls range={range} onRangeChange={setRange} />

            <div className="flex flex-col gap-6 lg:flex-row">
                <ScheduledHoursCard range={range} />
                <PunctualityTrendCard range={range} />
            </div>
        </>
    );
}
