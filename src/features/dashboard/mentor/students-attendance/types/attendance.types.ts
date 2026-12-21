
export type AttendanceStatus =
    | "onTime"
    | "excused"
    | "late"
    | "absent"
    | "partial";

export interface AttendanceStudent {
    id: string;
    name: string;
    role: string;
    schedule: string;
    firstJoin: string;
    lateness: string;
    connected: string;
    status: AttendanceStatus;
}

export interface AttendanceStatsData {
    present: number;
    total: number;
    late: number;
    absent: number;
    averageConnected: string;
}
