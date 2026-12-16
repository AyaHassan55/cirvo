
import {
    Link2,
    LockKeyhole,
    Globe2,
} from "lucide-react";

import { OverviewCard } from "./overview-card";
import { OverviewCardHeader } from "./overview-card-header";

interface AccessLinkItem {
    name: string;
    detail: string;
}

interface AccessLinksCardProps {
    title: string;
    description: string;
    items: AccessLinkItem[];
}

const linkStyles = [
    {
        icon: LockKeyhole,
        color: "text-[#31549B]",
    },
    {
        icon: Globe2,
        color: "text-[#A66A2D]",
    },
    {
        icon: Link2,
        color: "text-[#278A91]",
    },
];

export function AccessLinksCard({
    title,
    description,
    items,
}: AccessLinksCardProps) {
    return (
        <OverviewCard className="h-full min-h-[350px] rounded-[20px] p-6">
            <OverviewCardHeader
                icon={Link2}
                title={title}
                description={description}
                color="blue"
            />

            {/* Access Link Items */}
            <div className="mt-6 space-y-3">
                {items.map((item, index) => {
                    const style = linkStyles[index] ?? linkStyles[0];
                    const Icon = style.icon;

                    return (
                        <div
                            key={item.name}
                            className="flex min-h-[42px] items-center justify-between gap-3 rounded-[9px] border border-[#AEB1B8] bg-[#F3F3F3] px-4 py-2"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <Icon
                                    size={22}
                                    strokeWidth={1.7}
                                    className={`shrink-0 ${style.color}`}
                                />

                                <span className="truncate text-base font-medium text-[#292929]">
                                    {item.name}
                                </span>
                            </div>

                            <span className="shrink-0 text-sm text-[#74798A]">
                                {item.detail}
                            </span>
                        </div>
                    );
                })}
            </div>
        </OverviewCard>
    );
}
