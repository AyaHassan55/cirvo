"use client";

import { useTranslations } from "next-intl";

import { useMentorship } from "../hooks/use-mentorship";
import type { Member } from "../types";
import { MemberAvatar } from "./member-avatar";

function MemberList({ members, empty }: { members: Member[]; empty: string }) {
    if (members.length === 0) {
        return <p className="font-inter text-14 text-gray-400">{empty}</p>;
    }
    return (
        <div className="grid gap-2 sm:grid-cols-2">
            {members.map((member) => (
                <div key={member.id} className="flex items-center gap-2.5 rounded-10 border border-gray-200 p-3">
                    <MemberAvatar avatar={member.user.avatar} name={member.user.name} />
                    <div className="min-w-0">
                        <p className="truncate font-inter text-14 font-medium">{member.user.name}</p>
                        {member.user.phone ? (
                            <p dir="ltr" className="truncate font-inter text-12 text-gray-400">{member.user.phone}</p>
                        ) : null}
                    </div>
                </div>
            ))}
        </div>
    );
}

export function MentorshipSection() {
    const t = useTranslations("dashboard.members.mentorship");
    const tFeedback = useTranslations("dashboard.members.feedback");
    const query = useMentorship();

    if (query.isPending) {
        return <div className="h-32 animate-pulse rounded-[14px] bg-muted" />;
    }
    if (query.isError) {
        return (
            <div role="alert" className="rounded-[14px] border border-destructive/30 p-4 text-14 text-destructive">
                {tFeedback("mentorshipFailed")}
            </div>
        );
    }

    const data = query.data;
    return (
        <section className="grid gap-5 rounded-[14px] border border-dashboard-members-border bg-card p-5">
            <div>
                <h2 className="font-pjs text-16 font-semibold">{t("teams")}</h2>
                {data && data.teams.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                        {data.teams.map((team) => (
                            <span key={team.id} className="rounded-full bg-muted px-3 py-1.5 font-inter text-12-5">{team.name}</span>
                        ))}
                    </div>
                ) : <p className="mt-2 font-inter text-14 text-gray-400">{t("teamsEmpty")}</p>}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
                <div>
                    <h2 className="mb-3 font-pjs text-16 font-semibold">{t("mentors")}</h2>
                    <MemberList members={data?.mentors ?? []} empty={t("mentorsEmpty")} />
                </div>
                <div>
                    <h2 className="mb-3 font-pjs text-16 font-semibold">{t("students")}</h2>
                    <MemberList members={data?.students ?? []} empty={t("studentsEmpty")} />
                </div>
            </div>
        </section>
    );
}
