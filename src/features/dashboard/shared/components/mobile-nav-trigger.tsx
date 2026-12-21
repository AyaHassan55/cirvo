"use client";

import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";

import { useMobileNav } from "./mobile-nav-provider";

/** Hamburger button shown in the header below lg. */
export function MobileNavTrigger() {
    const t = useTranslations("dashboard");
    const { isOpen, open } = useMobileNav();

    return (
        <button
            type="button"
            onClick={open}
            aria-label={t("header.openMenu")}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            aria-controls="mobile-navigation-drawer"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-gray-200 bg-card text-dashboard-text-blue transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 lg:hidden"
        >
            <Menu aria-hidden className="h-5 w-5" />
        </button>
    );
}
