
"use client";

import {
    Bar,
    BarChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
} from "recharts";

interface ReportData {
    day: string;
    value: number;
}

interface ReportsChartProps {
    data: ReportData[];
}

export function ReportsChart({ data }: ReportsChartProps) {
    return (
        <div className="mt-5 h-[100px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    margin={{ top: 5, right: 0, left: 0, bottom: 0 }}
                    barCategoryGap="30%"
                >
                    <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={false}
                    />

                    <Tooltip
                        cursor={{ fill: "rgba(49, 134, 245, 0.06)" }}
                        contentStyle={{
                            borderRadius: 8,
                            border: "1px solid #E8EAF2",
                            fontSize: 11,
                            boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
                        }}
                        formatter={(value) => [`${value}%`, "Attendance"]}
                    />

                    <Bar
                        dataKey="value"
                        fill="#3186F5"
                        radius={[3, 3, 0, 0]}
                        maxBarSize={16}
                        isAnimationActive
                        animationDuration={1000}
                        animationEasing="ease-out"
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}