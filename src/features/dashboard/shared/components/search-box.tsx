"use client";

import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

/** Header search field. ⌘K / Ctrl+K focuses it (badge shows the shortcut). */
export function SearchBox() {
    const t = useTranslations("dashboard");
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                inputRef.current?.focus();
                inputRef.current?.select();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    return (
        <div className="hidden h-10 w-75 shrink-0 items-center gap-2.5 rounded-[10px] border border-gray-400 bg-gray-50 px-3.5 focus-within:border-primary-500 xl:flex">
            <Search
                aria-hidden
                className="h-6 w-6 shrink-0 text-gray-400"
                strokeWidth={1.75}
            />
            <input
                ref={inputRef}
                type="search"
                aria-label={t("header.searchLabel")}
                placeholder={t("header.searchPlaceholder")}
                className="min-w-0 flex-1 bg-transparent text-14 leading-5 text-gray-950 outline-none placeholder:text-gray-400 [&::-webkit-search-cancel-button]:hidden"
            />
            <kbd className="shrink-0 rounded-md border border-gray-200 bg-card px-1.5 py-0.5 text-11 font-semibold leading-4 text-gray-400">
                {t("header.searchShortcut")}
            </kbd>
        </div>
    );
}
