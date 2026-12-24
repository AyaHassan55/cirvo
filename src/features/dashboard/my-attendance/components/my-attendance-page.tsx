import { getMyAttendanceData } from "../data/my-attendance-data";
import type { MyAttendanceRole } from "../types";
import { MyAttendanceView } from "./my-attendance-view";

interface MyAttendancePageProps {
    role: MyAttendanceRole;
}

/**
 * Data-aware entry point shared by the mentor and student route pages.
 * Swapping the mock data source for an API happens entirely below this file.
 */
export async function MyAttendancePage({ role }: MyAttendancePageProps) {
    const data = await getMyAttendanceData(role);

    return <MyAttendanceView data={data} />;
}
