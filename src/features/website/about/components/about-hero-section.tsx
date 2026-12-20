import { getTranslations } from "next-intl/server";
import { PageHeroIntro } from "@/features/website/components/shared/page-hero-intro";

interface Stat {
    value: string;
    label: string;
}

export async function AboutHeroSection() {
    const t = await getTranslations("about.hero");
    const stats = t.raw("stats") as Stat[];

    return (
        <section className="relative isolate overflow-hidden bg-[#f2f2f3] bg-[linear-gradient(110deg,#ffffff_0%,#f2f0ff_48%,#d6e8ff_100%)]">
            <div className="website-container pb-16 pt-14 sm:pb-20 sm:pt-16 lg:pb-20">
                <PageHeroIntro
                    badge={t("badge")}
                    title={t("title")}
                    description={t("description")}
                />

                <dl className="mx-auto mt-10 grid max-w-[1280px] grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-6">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="flex min-h-[140px] flex-col items-center justify-center rounded-[20px] border border-[#dbe0f0] bg-white px-4 py-6 text-center shadow-[0_12px_32px_-16px_rgba(41,33,102,0.12)] sm:min-h-[152px]"
                        >
                            <dt className="text-[38px] font-bold leading-[1.15] tracking-[-0.02em] text-[#4f3fe3] sm:text-[44px] lg:text-[48px] lg:leading-[58px]">
                                {stat.value}
                            </dt>
                            <dd className="mt-2 text-sm font-bold leading-6 text-[#5e678a] sm:text-base">
                                {stat.label}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
