import { getTranslations } from "next-intl/server";

interface TeamMember {
    initials: string;
    name: string;
    role: string;
    bio: string;
}

export async function AboutTeamSection() {
    const t = await getTranslations("about.team");
    const members = t.raw("members") as TeamMember[];

    return (
        <section className="bg-white pb-16 pt-16 lg:pb-16 lg:pt-[88px]">
            <div className="website-container">
                <div className="mx-auto max-w-[1280px]">
                    <h2 className="text-center text-[28px] font-bold leading-[1.2] text-[#202226] sm:text-[32px] sm:leading-[38px]">
                        {t("title")}
                    </h2>

                    <ul className="mt-8 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:mt-10 xl:grid-cols-4">
                        {members.map((member) => (
                            <li
                                key={member.name}
                                className="flex min-h-[360px] flex-col overflow-hidden rounded-[24px] border border-[#dbe0f0] bg-white sm:min-h-[400px]"
                            >
                                <div className="flex h-[200px] shrink-0 items-center justify-center bg-[linear-gradient(120deg,#7e68ff_0%,#1aa5d3_49%,#2f8bff_100%)] sm:h-[214px]">
                                    <span
                                        aria-hidden="true"
                                        className="text-5xl font-bold leading-[58px] text-white"
                                    >
                                        {member.initials}
                                    </span>
                                </div>

                                <div className="flex flex-1 flex-col p-6">
                                    <h3 className="text-xl font-bold leading-7 text-[#202226]">
                                        {member.name}
                                    </h3>
                                    <p className="mt-1.5 text-sm leading-5 text-[#2f8bff]">
                                        {member.role}
                                    </p>
                                    <p className="mt-3 text-sm leading-[22px] text-[#5e678a]">
                                        {member.bio}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
