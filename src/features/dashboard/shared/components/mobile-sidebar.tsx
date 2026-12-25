"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { useMobileNav } from "./mobile-nav-provider";

interface MobileSidebarProps {
    /** Server-rendered `SidebarContent` passed through from the shell. */
    children: ReactNode;
}

const FOCUSABLE =
    'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/** Responsive sidebar drawer (below `lg`) with overlay, focus handling and scroll lock. */
export function MobileSidebar({ children }: MobileSidebarProps) {
    const t = useTranslations("dashboard");
    const { isOpen, close } = useMobileNav();
    const pathname = usePathname();

    const panelRef = useRef<HTMLElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const previouslyFocusedRef = useRef<HTMLElement | null>(null);

    // Close the drawer whenever the route changes (a nav link was clicked).
    useEffect(() => {
        close();
    }, [pathname, close]);

    useEffect(() => {
        if (!isOpen) return;

        previouslyFocusedRef.current =
            document.activeElement as HTMLElement | null;
        closeButtonRef.current?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                close();
                return;
            }

            if (event.key !== "Tab") return;

            const focusable =
                panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
            if (!focusable || focusable.length === 0) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
            previouslyFocusedRef.current?.focus();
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
                id="mobile-navigation-drawer"
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label={t("a11y.sidebar")}
                aria-hidden={isOpen ? undefined : true}
                inert={!isOpen}
                onClick={(event) => {
                    if ((event.target as HTMLElement).closest("a")) close();
                }}
                className={[
                    "fixed inset-y-0 inset-s-0 z-50 flex w-66 max-w-[85vw] flex-col gap-4.5 overflow-y-auto border-e border-dashboard-border bg-sidebar px-4 py-6",
                    "transition-transform duration-300 motion-reduce:transition-none lg:hidden",
                    isOpen
                        ? "translate-x-0"
                        : "ltr:-translate-x-full rtl:translate-x-full",
                ].join(" ")}
            >
                <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={close}
                    aria-label={t("header.closeMenu")}
                    className="absolute end-4 top-4 z-10 grid size-9 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                >
                    <X aria-hidden className="size-5" />
                </button>

                {children}
            </aside>
        </>
    );
}
