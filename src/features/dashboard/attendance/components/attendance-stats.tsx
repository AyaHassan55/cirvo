import { getTranslations } from "next-intl/server";

import { BadgeCell } from "@/components/shared/data-table";

import { getAttendanceStats } from "../data/attendance-data";

/**
 * The six designed stat cards (Figma "Frame 439"): tinted pill over a 48px
 * count, 168×142 at the design width — two/three/six columns as space allows.
 */
export async function AttendanceStats() {
    const [t, stats] = await Promise.all([
        getTranslations("dashboard"),
        getAttendanceStats(),
    ]);

    return (
        <div className="grid grid-cols-2 gap-6  sm:grid-cols-6">
            {stats.map((stat) => (
                <div
                    key={stat.id}
                    className="flex h-[142px] flex-col items-start gap-3 rounded-24 bg-card px-4 py-6"
                >
                    <BadgeCell
                        label={t(stat.labelKey)}
                        color={stat.color}
                        background={stat.background}
                    />
                    <p className="font-inter text-48 font-bold leading-[58px] text-gray-950">
                        {stat.count}
                    </p>
                </div>
            ))}
        </div>
    );
}
