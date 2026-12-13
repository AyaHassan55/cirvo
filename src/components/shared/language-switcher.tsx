"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LanguageSwitcher() {
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();

    const switchLocale = () => {
        router.replace(pathname, {
            locale: locale === "en" ? "ar" : "en",
        });
    };

    return (
        <button type="button" onClick={switchLocale}>
            {locale === "en" ? "العربية" : "English"}
        </button>
    );
}