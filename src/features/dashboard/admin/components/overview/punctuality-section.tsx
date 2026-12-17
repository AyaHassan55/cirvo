import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { getPunctuality } from "../../data/overview-data";
import { PunctualityChart } from "./punctuality-chart";

/** Server wrapper: loads the 14-day punctuality series. */
export async function PunctualitySection() {
    const data = await getPunctuality();

    return (
        <SectionFadeIn delay={0.05}>
            <PunctualityChart data={data} />
        </SectionFadeIn>
    );
}
