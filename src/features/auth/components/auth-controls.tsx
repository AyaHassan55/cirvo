"use client";

import { useEffect, useState } from "react";
import { Globe, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";

import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Language and theme controls for the authentication screens.
 * Sits in the corner of the form panel and stays out of the form flow.
 */
export function AuthControls({ className }: { className?: string }) {
    const t = useTranslations("auth.shared");
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    const isDark = mounted && resolvedTheme === "dark";

    const switchLocale = () => {
        router.replace(pathname, {
            locale: locale === "en" ? "ar" : "en",
        });
    };

    return (
        <div
            className={cn(
                "inline-flex items-center gap-1 rounded-xl border border-[#E1E1E5] bg-white/80 p-1 shadow-[0_2px_10px_-4px_rgba(16,17,20,0.18)] backdrop-blur",
                "dark:border-[#2A3350] dark:bg-[#151B2E]/80",
                className,
            )}
        >
            <button
                type="button"
                onClick={switchLocale}
                aria-label={
                    locale === "en" ? t("switchToArabic") : t("switchToEnglish")
                }
                title={t("language")}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#4A4B50] transition-colors hover:bg-[#F2F2F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F8BFF] dark:text-[#C7CCDA] dark:hover:bg-[#242C45]"
            >
                <Globe aria-hidden className="size-3.5" strokeWidth={2} />
                <span aria-hidden dir="ltr">
                    {locale === "en" ? "EN" : "ع"}
                </span>
            </button>

            <span
                aria-hidden
                className="h-4 w-px bg-[#E1E1E5] dark:bg-[#2A3350]"
            />

            <button
                type="button"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                aria-label={isDark ? t("switchToLight") : t("switchToDark")}
                title={t("theme")}
                aria-pressed={isDark}
                className="grid size-8 place-items-center rounded-lg text-[#4A4B50] transition-colors hover:bg-[#F2F2F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F8BFF] dark:text-[#C7CCDA] dark:hover:bg-[#242C45]"
            >
                {mounted && isDark ? (
                    <Sun aria-hidden className="size-4" strokeWidth={2} />
                ) : (
                    <Moon aria-hidden className="size-4" strokeWidth={2} />
                )}
            </button>
        </div>
    );
}
