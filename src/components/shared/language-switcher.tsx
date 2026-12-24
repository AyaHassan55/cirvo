"use client";

import { useLocale, useTranslations } from "next-intl";

import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
    className?: string;
}

/** Compact language toggle used beside the theme switch. */
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();
    const t = useTranslations("common.language");

    const switchLocale = () => {
        router.replace(pathname, {
            locale: locale === "en" ? "ar" : "en",
        });
    };

    return (
        <button
            type="button"
            onClick={switchLocale}
            aria-label={
                locale === "en" ? t("switchToArabic") : t("switchToEnglish")
            }
            className={cn(
                "grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-gray-200 bg-card text-14 font-bold text-dashboard-text-blue transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                className,
            )}
        >
            <span aria-hidden>{locale === "en" ? "ع" : "EN"}</span>
        </button>
    );
}
