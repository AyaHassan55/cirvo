import { useTranslations } from "next-intl";

import { ACCESS_LINKS_STATS } from "../data/access-links-data";

const STAT_ITEMS = [
    {
        key: "activeLinks",
        value: ACCESS_LINKS_STATS.activeLinks,
    },
    {
        key: "guestsThisMonth",
        value: ACCESS_LINKS_STATS.guestsThisMonth,
    },
    {
        key: "revokedLinks",
        value: ACCESS_LINKS_STATS.revokedLinks,
    },
] as const;

export function AccessLinksStats() {
    const t = useTranslations("dashboardAdminAccessLink");

    return (
        <section
            aria-label={t("stats.title")}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
            {STAT_ITEMS.map((item) => (
                <article
                    key={item.key}
                    className="flex min-h-[89px] flex-col justify-center rounded-[18px] border border-[#D9D9D9] bg-white px-4 py-3"
                >
                    <p className="font-inter text-xs leading-4 text-gray-400">
                        {t(`stats.${item.key}`)}
                    </p>

                    <p className="mt-1 font-inter text-xl font-semibold leading-6 text-[#292929]">
                        {item.value}
                    </p>
                </article>
            ))}
        </section>
    );
}