"use client";

import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

import type { DashboardUser } from "../config/types";

interface UserMenuProps {
    user: DashboardUser;
}

/** Header account menu: identity summary + sign-out link. */
export function UserMenu({ user }: UserMenuProps) {
    const t = useTranslations("dashboard");
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleMouseDown = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("mousedown", handleMouseDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleMouseDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    return (
        <div ref={containerRef} className="relative shrink-0">
            <button
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="menu"
                aria-label={t("profile.menuLabel")}
                onClick={() => setIsOpen((open) => !open)}
                className="flex items-center gap-2.5 rounded-[10px] p-1 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
            >
                <span
                    aria-hidden
                    className={[
                        "grid h-9 w-9 shrink-0 place-items-center rounded-full text-13 font-bold",
                        user.avatarClassName ?? "bg-primary-100",
                        user.avatarTextClassName ?? "text-primary-500",
                    ].join(" ")}
                >
                    {user.initials}
                </span>
                <span className="hidden flex-col text-start lg:flex">
                    <span className="text-14 font-bold leading-5 text-gray-950">
                        {user.name}
                    </span>
                    <span className="text-12 leading-4 text-gray-400">
                        {user.roleLabel}
                    </span>
                </span>
            </button>

            {isOpen && (
                <div
                    role="menu"
                    aria-label={t("profile.menuLabel")}
                    className="absolute inset-e-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-xl border border-dashboard-border bg-card p-1 shadow-xl"
                >
                    <div className="px-3 py-2">
                        <p className="truncate text-14 font-bold leading-5 text-gray-950">
                            {user.name}
                        </p>
                        <p className="truncate text-12 leading-4 text-gray-400">
                            {user.roleLabel}
                        </p>
                    </div>
                    <div className="mx-1 my-1 h-px bg-dashboard-border" />
                    <Link
                        role="menuitem"
                        href="/login"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-14 leading-5 text-gray-950 transition-colors hover:bg-gray-50"
                    >
                        <LogOut aria-hidden className="h-4 w-4 text-gray-400" />
                        {t("profile.signOut")}
                    </Link>
                </div>
            )}
        </div>
    );
}
