import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { AttendanceStats } from "@/features/dashboard/attendance/components/attendance-stats";
import { AttendanceTable } from "@/features/dashboard/attendance/components/attendance-table";
import { AttendanceTitleRow } from "@/features/dashboard/attendance/components/attendance-title-row";
import {
    getAttendanceCsv,
    getAttendanceRows,
} from "@/features/dashboard/attendance/data/attendance-data";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}

/**
 * Admin · Today's attendance ->> heading row with the CSV
 */
export default async function AttendancePage() {
    const [csv, rows] = await Promise.all([
        getAttendanceCsv(),
        getAttendanceRows(),
    ]);

    return (
        <>
            <AttendanceTitleRow csv={csv} />
            <AttendanceStats />
            <section className="flex flex-col gap-3.5 rounded-[14px] border border-gray-200 bg-card p-5">
                <AttendanceTable rows={rows} />
            </section>
        </>
    );
}
