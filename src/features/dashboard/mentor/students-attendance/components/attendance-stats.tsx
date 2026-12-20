
import { STUDENTS_ATTENDANCE_STATS } from "@/features/dashboard/attendance/data/attendance-data";
import { getTranslations } from "next-intl/server";


export async function AttendanceStats() {
    const t = await getTranslations("dashboardMentor.studentsAttendance");

    const stats = [
        {
            id: "present",
            label: t("stats.present"),
            value: STUDENTS_ATTENDANCE_STATS.present,
            description: `${t("stats.of")} ${STUDENTS_ATTENDANCE_STATS.total}`,
        },
        {
            id: "late",
            label: t("stats.late"),
            value: STUDENTS_ATTENDANCE_STATS.late,
        },
        {
            id: "absent",
            label: t("stats.absent"),
            value: STUDENTS_ATTENDANCE_STATS.absent,
        },
        {
            id: "averageConnected",
            label: t("stats.averageConnected"),
            value: STUDENTS_ATTENDANCE_STATS.averageConnected,
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat, index) => (
                <div
                    key={stat.id}
                    className="attendance-stat-card flex min-h-16.5 flex-col justify-center rounded-xl border border-[#D9D9DE] bg-white px-3 py-2.5 sm:min-h-16.5 sm:px-4"
                    style={{
                        animationDelay: `${index * 100}ms`,
                    }}
                >
                    <p className="text-sm font-normal leading-4 text-[#9296A3]">
                        {stat.label}
                    </p>

                    <p className="mt-0.5 text-base font-semibold leading-5 text-[#24242B]">
                        {stat.value}
                    </p>

                    {stat.description && (
                        <p className="mt-0.5 text-sm font-medium leading-3 text-[#16845D]">
                            {stat.description}
                        </p>
                    )}
                </div>
            ))}
        </div>
    );
}
