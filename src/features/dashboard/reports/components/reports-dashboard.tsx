"use client";

import { useState } from "react";

import { PunctualityTrendCard } from "./punctuality-trend-card";
import { ReportsControls } from "./reports-controls";
import { ScheduledHoursCard } from "./scheduled-hours-card";
import type { ReportRange } from "../types";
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
