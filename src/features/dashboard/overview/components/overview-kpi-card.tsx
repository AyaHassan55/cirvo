import type { OverviewKpi, OverviewVariant } from "../config/types";

/** Card geometry from the Figma frames (radius/border differ per role). */
const VARIANT_CARD_CLASS: Record<OverviewVariant, string> = {
    mentor: "h-26 rounded-[14px] border border-[#DDE3F2] dark:border-dashboard-border bg-white",
    student: "h-[106px] rounded-24",
};

/** Mentor: white cards, stacked label → value. */
function MentorKpi({ kpi }: { kpi: OverviewKpi }) {
    return (
        <div className="flex h-full flex-col justify-center gap-2 px-4">
            <p className="font-pjs text-13 leading-4 text-gray-400">
                {kpi.label}
            </p>
            <span className="font-pjs text-20 font-bold leading-6 text-gray-950">
                {kpi.value}
            </span>
        </div>
    );
}

/** Student: light cards, gradient card 1 — label left, value right. */
function StudentKpi({ kpi }: { kpi: OverviewKpi }) {
    return (
        <div
            className={[
                "flex h-full flex-col justify-between p-5",
                kpi.valueColor === "gradient"
                    ? "bg-[linear-gradient(90deg,#2A1A7A_0%,#103A8A_60%,#076A86_100%)]"
                    : "bg-white",
            ].join(" ")}
        >
            <p
                className={[
                    "font-pjs text-14 leading-5",
                    kpi.valueColor === "gradient"
                        ? "text-white/70"
                        : "text-gray-400",
                ].join(" ")}
            >
                {kpi.label}
            </p>
            <span
                className={[
                    "self-end font-pjs text-40 font-extrabold leading-12",
                    kpi.valueColor === "gradient"
                        ? "text-white"
                        : kpi.valueClassName ?? "text-gray-950",
                ].join(" ")}
            >
                {kpi.value}
            </span>
        </div>
    );
}

/** One KPI card holding 2 (Mentor) or 3 (Student) values. */
export function OverviewKpiCard({
    variant,
    kpis,
}: {
    variant: OverviewVariant;
    kpis: OverviewKpi[];
}) {
    const inner =
        variant === "mentor" ? (
            <div className="flex h-full items-center">
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                    {kpis.map((kpi) => (
                        <MentorKpi key={kpi.label} kpi={kpi} />
                    ))}
                </div>
            </div>
        ) : (
            <div className="grid h-full grid-cols-3 gap-3.5">
                {kpis.map((kpi) => (
                    <StudentKpi key={kpi.label} kpi={kpi} />
                ))}
            </div>
        );

    return <div className={VARIANT_CARD_CLASS[variant]}>{inner}</div>;
}
