import { CalendarPlus, Video } from "lucide-react";

import { Link } from "@/i18n/navigation";

import type { BannerAction } from "../config/types";

const APPEARANCE_CLASS: Record<BannerAction["appearance"], string> = {
    gradient:
        "bg-[linear-gradient(90deg,#7E68FF_0%,#1AA5D3_49.52%,#2F8BFF_100%)] text-white hover:brightness-105",
    outline: "border border-gray-300 bg-transparent text-gray-400 hover:bg-white",
};

const ICON: Record<BannerAction["appearance"], typeof CalendarPlus> = {
    gradient: CalendarPlus,
    outline: Video,
};

/** CTA on the dark banner ("Schedule a session" / "Join session"). */
export function OverviewBannerAction({ label, href, appearance }: BannerAction) {
    const Icon = ICON[appearance];

    return (
        <Link
            href={href}
            className={["flex h-10 shrink-0 items-center gap-2 rounded-[10px] px-4 font-pjs text-14 font-bold leading-5 transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500", APPEARANCE_CLASS[appearance]].join(" ")}
        >
            <Icon aria-hidden className="h-5 w-5 shrink-0" strokeWidth={2} />
            {label}
        </Link>
    );
}
