import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { getLiveMembers, type LiveMember } from "../../data/overview-data";

interface LiveCardProps {
    members: LiveMember[];
}

const statusDot: Record<LiveMember["status"], { bg: string; dot: string }> = {
    inConversation: { bg: "var(--warning-50)", dot: "var(--warning-600)" },
    available: { bg: "var(--success-50)", dot: "var(--success-500)" },
};

async function LiveCardContent({ members }: LiveCardProps) {
    const t = await getTranslations("dashboard");

    return (
        <section className="flex h-full flex-col gap-6 rounded-[24px] border border-gray-200 bg-card px-4 py-6 font-inter">
            <div className="flex items-center justify-between">
                <h2 className="text-20 font-bold leading-6 text-gray-950">
                    {t("live.title")}
                </h2>
                <Link
                    href="/dashboard/office"
                    className="text-12 leading-4 text-dashboard-chart-blue transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashboard-chart-blue"
                >
                    {t("live.enterOffice")}
                </Link>
            </div>

            <ul className="flex flex-col gap-6">
                {members.map((member) => {
                    const status = statusDot[member.status];
                    return (
                        <li key={member.id} className="flex h-[42px] items-center gap-3">
                            <span
                                aria-hidden
                                className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full text-14 font-bold text-dashboard-on-color"
                                style={{ backgroundColor: member.avatarBg }}
                            >
                                {member.initials}
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="truncate text-16 font-bold leading-[22px] text-gray-950">
                                    {member.name}
                                </span>
                                <span className="truncate text-12 leading-4 text-dashboard-muted-blue">
                                    {member.room} ·{" "}
                                    {t(
                                        member.status === "available"
                                            ? "live.status.available"
                                            : "live.status.inConversation",
                                    )}
                                </span>
                            </span>
                            <span
                                aria-hidden
                                className="grid h-[14px] w-[14px] shrink-0 place-items-center rounded-full"
                                style={{ backgroundColor: status.bg }}
                            >
                                <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: status.dot }}
                                />
                            </span>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

/** Server wrapper: loads who is currently in the virtual office. */
export async function LiveSection() {
    const members = await getLiveMembers();

    return (
        <SectionFadeIn delay={0.05}>
            <LiveCardContent members={members} />
        </SectionFadeIn>
    );
}
