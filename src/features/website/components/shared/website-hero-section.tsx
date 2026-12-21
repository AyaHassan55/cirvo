import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { PageHeroIntro } from "./page-hero-intro";

interface WebsiteHeroSectionProps {
    badge?: string;
    title: string;
    description: string;
    children?: ReactNode;
    className?: string;
    containerClassName?: string;
}

/**
 * Shared gradient hero used by the marketing pages
 * (Security, Help, Contact and the existing Pricing/About frames).
 */
export function WebsiteHeroSection({
    badge,
    title,
    description,
    children,
    className,
    containerClassName,
}: WebsiteHeroSectionProps) {
    return (
        <section
            className={cn(
                "relative isolate overflow-hidden bg-[linear-gradient(110deg,#ffffff_0%,#f2f0ff_48%,#d6e8ff_100%)] dark:bg-[linear-gradient(110deg,#0B0F1A_0%,#151331_48%,#0C1B2E_100%)]",
                className,
            )}
        >
            <div
                className={cn(
                    "website-container pb-16 pt-14 sm:pb-20 sm:pt-16 lg:pb-20",
                    containerClassName,
                )}
            >
                <PageHeroIntro
                    badge={badge}
                    title={title}
                    description={description}
                />
                {children}
            </div>
        </section>
    );
}
