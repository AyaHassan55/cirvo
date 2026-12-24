import type { OverviewBanner as BannerModel, OverviewVariant } from "../config/types";
import { OverviewBannerAction } from "./overview-banner-action";

/** Geometry straight from the Figma frames (radius/height differ per role). */
const VARIANT_CLASS: Record<
    OverviewVariant,
    { row: string; card: string; title: string; action: string }
> = {
    mentor: {
        row: "h-32",
        card: "h-32 rounded-[14px]",
        title: "font-readex text-32 font-semibold leading-[38px] text-white",
        action: "pr-2",
    },
    student: {
        row: "h-[134px]",
        card: "h-[134px] rounded-24",
        title: "font-readex text-32 font-semibold leading-10 text-white",
        action: "",
    },
};

/**
 * Dark gradient banner — Mentor ("Hi Sara / My day") and Student ("Good
 * evening, Nour") share one component; variant only swaps geometry.
 */
export function OverviewBanner({
    variant,
    eyebrow,
    title,
    meta,
    banner,
}: BannerModel & { variant: OverviewVariant }) {
    const v = VARIANT_CLASS[variant];

    return (
        <div className={["flex items-center", v.row].join(" ")}>
            <div
                className={[
                    "relative flex w-full items-center justify-between overflow-hidden bg-[linear-gradient(90deg,#0E7490_0%,#1B1F4A_45%,#0E1530_100%)]",
                    v.card,
                ].join(" ")}
            >
                <div className="flex flex-col gap-1.5 pl-6">
                    <p className="font-pjs text-14 leading-5 text-[#D4D6E4]">
                        {eyebrow}
                    </p>
                    <h2 className={v.title}>{title}</h2>
                    <p className="font-pjs text-14 leading-5 text-[#D4D6E4]">
                        {meta}
                    </p>
                </div>
                <div className={["flex items-center gap-2", v.action].join(" ")}>
                    <OverviewBannerAction {...banner.action} />
                </div>
            </div>
        </div>
    );
}
