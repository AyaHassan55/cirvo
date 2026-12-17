"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { useMobileNav } from "./mobile-nav-provider";

interface MobileSidebarProps {
    /** Server-rendered `SidebarContent` passed through from the shell. */
    children: ReactNode;
}

/**
 * Off-canvas navigation drawer for < lg. The content itself comes from the
 * server (`SidebarContent`), so nothing is duplicated.
 */
export function MobileSidebar({ children }: MobileSidebarProps) {
    const t = useTranslations("dashboard");
    const { isOpen, close } = useMobileNav();
    const pathname = usePathname();

    // Close the drawer whenever the route changes (a nav link was clicked).
    useEffect(() => {
        close();
    }, [pathname, close]);

    // Escape closes the drawer and the page behind it stops scrolling.
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") close();
        };

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [isOpen, close]);

    return (
        <>
            <div
                aria-hidden
                onClick={close}
                className={[
                    "fixed inset-0 z-40 bg-dashboard-overlay transition-opacity duration-300 motion-reduce:transition-none lg:hidden",
                    isOpen ? "opacity-100" : "pointer-events-none opacity-0",
                ].join(" ")}
            />
            <aside
                aria-label={t("a11y.sidebar")}
                aria-hidden={!isOpen}
                inert={!isOpen}
                className={[
                    "fixed inset-y-0 start-0 z-50 flex w-[264px] max-w-[85vw] flex-col gap-[18px] overflow-y-auto border-e border-dashboard-border bg-sidebar px-4 py-6 font-pjs",
                    "transition-transform duration-300 motion-reduce:transition-none lg:hidden",
                    isOpen ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full",
                ].join(" ")}
            >
                {children}
            </aside>
        </>
    );
}
