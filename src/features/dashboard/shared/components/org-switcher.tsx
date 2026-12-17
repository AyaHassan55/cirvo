"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { useTranslations } from "next-intl";

import type { OrganizationSummary } from "../config/types";

interface OrgSwitcherProps {
    orgs: OrganizationSummary[];
}

/** Organization card in the sidebar — real dropdown over the mock org list. */
export function OrgSwitcher({ orgs }: OrgSwitcherProps) {
    const t = useTranslations("dashboard");
    const [isOpen, setIsOpen] = useState(false);
    const [selectedId, setSelectedId] = useState(orgs[0]?.id);
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOrg = orgs.find((org) => org.id === selectedId) ?? orgs[0];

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

    if (!selectedOrg) return null;

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                aria-label={t("org.switchLabel")}
                onClick={() => setIsOpen((open) => !open)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-gray-200 bg-card p-2.5 text-start transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
            >
                <span
                    aria-hidden
                    className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-dashboard-primary-soft text-13 font-bold text-primary-500"
                >
                    {selectedOrg.initials}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate text-14 font-bold leading-5 text-gray-950">
                        {selectedOrg.name}
                    </span>
                    <span className="truncate text-12 leading-4 text-gray-400">
                        {t(selectedOrg.roleKey)} · {selectedOrg.timezone}
                    </span>
                </span>
                <span
                    aria-hidden
                    className="flex w-6 shrink-0 flex-col items-center text-gray-300"
                >
                    <ChevronUp className="h-[18px] w-[18px]" strokeWidth={2} />
                    <ChevronDown className="-mt-1 h-[18px] w-[18px]" strokeWidth={2} />
                </span>
            </button>

            {isOpen && (
                <ul
                    role="listbox"
                    aria-label={t("org.switchLabel")}
                    className="absolute start-0 top-full z-30 mt-1 w-full overflow-hidden rounded-xl border border-dashboard-border bg-card py-1 shadow-xl"
                >
                    {orgs.map((org) => {
                        const isSelected = org.id === selectedOrg.id;
                        return (
                            <li key={org.id} role="option" aria-selected={isSelected}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedId(org.id);
                                        setIsOpen(false);
                                    }}
                                    className="flex w-full items-center gap-2.5 px-3 py-2 text-start transition-colors hover:bg-gray-50"
                                >
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-14 font-medium leading-5 text-gray-950">
                                            {org.name}
                                        </span>
                                        <span className="block truncate text-12 leading-4 text-gray-400">
                                            {t(org.roleKey)} · {org.timezone}
                                        </span>
                                    </span>
                                    {isSelected && (
                                        <Check
                                            aria-hidden
                                            className="h-4 w-4 shrink-0 text-primary-500"
                                        />
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
