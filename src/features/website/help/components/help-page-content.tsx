"use client";

import { useState } from "react";
import {
    Activity,
    ArrowRight,
    ClipboardCheck,
    CreditCard,
    FileText,
    MonitorSmartphone,
    Search,
    Star,
    Video,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { IconInfoCard } from "@/features/website/components/shared/icon-info-card";
import { SupportCallout } from "@/features/website/components/shared/support-callout";
import { WebsiteHeroSection } from "@/features/website/components/shared/website-hero-section";

const TOPICS = [
    {
        id: "gettingStarted",
        icon: Star,
        count: 8,
        iconClassName:
            "bg-[#F0EFF5] text-[#7E68FF] dark:bg-[#1E1A3A] dark:text-[#B8B5EB]",
    },
    {
        id: "virtualOffice",
        icon: MonitorSmartphone,
        count: 12,
        iconClassName:
            "bg-[#EAF2FF] text-[#2F8BFF] dark:bg-[#142A3A] dark:text-[#4D9BFF]",
    },
    {
        id: "attendance",
        icon: ClipboardCheck,
        count: 10,
        iconClassName:
            "bg-[#EAF7F0] text-[#0F7B54] dark:bg-[#173A2E] dark:text-[#34D399]",
    },
    {
        id: "reports",
        icon: Activity,
        count: 6,
        iconClassName:
            "bg-[#FFF5E8] text-[#C58A35] dark:bg-[#3A2A12] dark:text-[#F2A93B]",
    },
    {
        id: "recordings",
        icon: Video,
        count: 7,
        iconClassName:
            "bg-[#E6F7FA] text-[#0E7490] dark:bg-[#10262B] dark:text-[#3ED6F0]",
    },
    {
        id: "billing",
        icon: CreditCard,
        count: 9,
        iconClassName:
            "bg-[#FCEEEE] text-[#D96B6B] dark:bg-[#3A1D22] dark:text-[#F87171]",
    },
] as const;

const MOST_READ = [
    "countedLateness",
    "pendingReview",
    "driveFolder",
    "guestLink",
    "forgotPassword",
] as const;

type SiteContent = Record<string, unknown> | null;

export function HelpPageContent({
    siteContent: _siteContent,
}: {
    siteContent?: SiteContent;
} = {}) {
    const t = useTranslations("help");
    const [query, setQuery] = useState("");

    const normalizedQuery = query.trim().toLocaleLowerCase();
    const matches = (text: string) =>
        text.toLocaleLowerCase().includes(normalizedQuery);

    const filteredTopics = TOPICS.filter(
        (topic) =>
            !normalizedQuery ||
            matches(t(`topics.items.${topic.id}.title`)) ||
            matches(t(`topics.items.${topic.id}.description`)),
    );

    const filteredMostRead = MOST_READ.filter(
        (id) => !normalizedQuery || matches(t(`mostRead.items.${id}`)),
    );

    const nothingFound =
        filteredTopics.length === 0 && filteredMostRead.length === 0;

    return (
        <>
            <WebsiteHeroSection
                badge={t("hero.badge")}
                title={t("hero.title")}
                description={t("hero.description")}
            >
                <div className="relative mx-auto mt-8 w-full max-w-3xl">
                    <label htmlFor="help-search" className="sr-only">
                        {t("hero.searchLabel")}
                    </label>
                    <Search
                        aria-hidden
                        className="pointer-events-none absolute start-5 top-1/2 size-5 -translate-y-1/2 text-gray-400"
                    />
                    <input
                        id="help-search"
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={t("hero.searchPlaceholder")}
                        className="h-14 w-full rounded-full border border-[#E5E8F1] bg-card ps-13 pe-5 text-base text-gray-950 outline-none transition-colors placeholder:text-gray-400 focus-visible:border-primary-500 focus-visible:ring-2 focus-visible:ring-primary-500/20 dark:border-[#263147]"
                    />
                </div>

                <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredTopics.map(
                        ({ id, icon: Icon, count, iconClassName }) => (
                            <IconInfoCard
                                key={id}
                                icon={<Icon className="size-5" />}
                                iconClassName={iconClassName}
                                title={t(`topics.items.${id}.title`)}
                                description={t(
                                    `topics.items.${id}.description`,
                                )}
                                footer={
                                    <span className="text-sm font-medium text-[#2F8BFF]">
                                        {t("topics.articles", { count })}
                                    </span>
                                }
                            />
                        ),
                    )}
                </div>
            </WebsiteHeroSection>

            <section className="bg-background py-14 sm:py-16 lg:py-20">
                <div className="website-container flex flex-col gap-8">
                    <h2 className="text-center text-[28px] font-bold leading-tight tracking-[-0.02em] text-gray-950 sm:text-[32px] sm:leading-10">
                        {t("mostRead.title")}
                    </h2>

                    <ul className="flex flex-col gap-3">
                        {filteredMostRead.map((id) => (
                            <li
                                key={id}
                                className="flex items-center gap-3 rounded-full bg-[#F0F1F5] px-3 py-2.5 sm:px-5 dark:bg-[#1A2233]"
                            >
                                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#E5E8F1] bg-card text-gray-400 dark:border-[#263147]">
                                    <FileText className="size-4" />
                                </span>

                                <span className="min-w-0 flex-1 text-sm font-medium leading-5 text-gray-950">
                                    {t(`mostRead.items.${id}`)}
                                </span>

                                <ArrowRight
                                    aria-hidden
                                    className="size-4 shrink-0 text-gray-400 rtl:-scale-x-100"
                                />
                            </li>
                        ))}
                    </ul>

                    {nothingFound && (
                        <p className="text-center text-sm leading-6 text-text-muted">
                            {t("empty")}
                        </p>
                    )}

                    <SupportCallout
                        title={t("support.title")}
                        description={t("support.description")}
                        action={
                            <Button
                                asChild
                                variant="gradient"
                                className="h-10 rounded-lg px-4 font-inter text-14 font-semibold text-white"
                            >
                                <Link href="/contact">
                                    {t("support.action")}
                                </Link>
                            </Button>
                        }
                    />
                </div>
            </section>
        </>
    );
}
