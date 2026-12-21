import { Check } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { SupportCallout } from "@/features/website/components/shared/support-callout";

const PROTECTION_ITEMS = [
    "encryption",
    "passwords",
    "sessions",
    "signInError",
    "attemptLimits",
    "staffAccess",
] as const;

export async function SecurityProtectionSection() {
    const [t, tReport] = await Promise.all([
        getTranslations("security.protection"),
        getTranslations("security.report"),
    ]);

    const columns = [
        PROTECTION_ITEMS.slice(0, 3),
        PROTECTION_ITEMS.slice(3),
    ];

    return (
        <section className="bg-background py-14 sm:py-16 lg:py-20">
            <div className="website-container flex flex-col gap-8">
                <h2 className="text-center text-[28px] font-bold leading-tight tracking-[-0.02em] text-gray-950 sm:text-[32px] sm:leading-10">
                    {t("title")}
                </h2>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {columns.map((items, index) => (
                        <ul
                            key={`protection-${index}`}
                            className="flex flex-col gap-6 rounded-[14px] bg-[#F0F1F5] p-6 dark:bg-[#1A2233]"
                        >
                            {items.map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-3"
                                >
                                    <span
                                        aria-hidden
                                        className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#4F8BFF_0%,#0EA5E9_100%)] text-white"
                                    >
                                        <Check
                                            className="size-3.5"
                                            strokeWidth={3}
                                        />
                                    </span>
                                    <span className="text-sm leading-6 text-gray-950 sm:text-base">
                                        {t(`items.${item}`)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ))}
                </div>

                <SupportCallout
                    title={tReport("title")}
                    description={tReport("description")}
                    action={
                        <Button
                            asChild
                            variant="outline"
                            className="h-10 rounded-lg px-4 font-inter text-14"
                        >
                            <a href="mailto:security@cirvo.app">
                                {tReport("action")}
                            </a>
                        </Button>
                    }
                />
            </div>
        </section>
    );
}
