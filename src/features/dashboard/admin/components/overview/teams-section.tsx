import { getTranslations } from "next-intl/server";

import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { getTeamComparison, type TeamPunctuality } from "../../data/overview-data";

interface TeamsCardProps {
    teams: TeamPunctuality[];
}

async function TeamsCardContent({ teams }: TeamsCardProps) {
    const t = await getTranslations("dashboard");

    return (
        <section className="flex h-full flex-col gap-6 rounded-[24px] border border-gray-200 bg-card px-4 py-6 font-inter">
            <div className="flex flex-col gap-1">
                <h2 className="text-20 font-bold leading-6 text-gray-950">
                    {t("teams.title")}
                </h2>
                <p className="text-12 leading-4 text-gray-400">
                    {t("teams.thisWeek")}
                </p>
            </div>

            <ul className="flex flex-col gap-6">
                {teams.map((team) => (
                    <li key={team.id} className="flex flex-col gap-2">
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="text-14 leading-5 text-gray-950">
                                {t(team.labelKey)}
                            </span>
                            <span className="flex items-baseline gap-1.5">
                                <span className="text-14 leading-5 text-gray-950">
                                    {team.punctual}%
                                </span>
                                <span className="text-12 leading-4 text-gray-400">
                                    {t("teams.punctual")}
                                </span>
                            </span>
                        </div>
                        <div
                            role="img"
                            aria-label={`${t(team.labelKey)}: ${team.punctual}%`}
                            className="h-1.5 w-full overflow-hidden rounded-full bg-dashboard-chart-grid"
                        >
                            <div
                                className="h-full rounded-full motion-guard transition-[width] duration-700 motion-reduce:transition-none"
                                style={{
                                    width: `${team.punctual}%`,
                                    backgroundColor: team.fill,
                                }}
                            />
                        </div>
                    </li>
                ))}
            </ul>

            <p className="mt-auto rounded-[24px] bg-gray-50 px-4 py-[18px] text-14 leading-5 text-gray-400">
                {t("teams.note")}
            </p>
        </section>
    );
}

/** Server wrapper: loads this week's team punctuality comparison. */
export async function TeamsSection() {
    const teams = await getTeamComparison();

    return (
        <SectionFadeIn delay={0.05}>
            <TeamsCardContent teams={teams} />
        </SectionFadeIn>
    );
}
