"use client";

import { Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";

/** Dark-mode toggle wired to the app-wide next-themes provider. */
export function ThemeToggle() {
    const t = useTranslations("dashboard");
    const { theme, setTheme } = useTheme();

    const toggleTheme = () => {
        setTheme(theme === "dark" ? "light" : "dark");
    };

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={t("header.themeToggle")}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-gray-200 bg-card text-dashboard-text-blue transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
        >
            <Moon aria-hidden className="h-5 w-5" strokeWidth={2} />
        </button>
    );
}
