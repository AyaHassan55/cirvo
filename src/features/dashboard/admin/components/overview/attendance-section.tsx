import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { getAttendance } from "../../data/overview-data";
import { AttendanceCard } from "./attendance-card";

/** Server wrapper: loads attendance records for the date picker. */
export async function AttendanceSection() {
    const data = await getAttendance();

    return (
        <SectionFadeIn delay={0.05}>
            <AttendanceCard data={data} />
        </SectionFadeIn>
    );
}
