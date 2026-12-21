
import type { AttendanceStatsData } from "../types/attendance.types";

interface AttendanceStatsProps {
    data: AttendanceStatsData;
    labels: {
        present: string;
        late: string;
        absent: string;
        averageConnected: string;
        of: string;
    };
}

export function StudentAttendanceStats({
    data,
    labels,
}: AttendanceStatsProps) {
    const stats = [
        {
            label: labels.present,
            value: data.present,
            description: `${labels.of} ${data.total}`,
        },
        {
            label: labels.late,
            value: data.late,
        },
        {
            label: labels.absent,
            value: data.absent,
        },
        {
            label: labels.averageConnected,
            value: data.averageConnected,
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => (
                <div
                    key={stat.label}
                    className="min-w-0 rounded-xl border border-border bg-card p-4"
                >
                    <p className="text-xs text-muted-foreground">
                        {stat.label}
                    </p>

                    <p className="mt-1 text-lg font-semibold text-foreground">
                        {stat.value}
                    </p>

                    {stat.description && (
                        <p className="mt-1 text-xs text-emerald-600">
                            {stat.description}
                        </p>
                    )}
                </div>
            ))}
        </div>
    );
}
