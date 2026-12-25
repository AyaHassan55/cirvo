
import { VideoIcon } from "lucide-react";
import { OverviewCard } from "./overview-card";
import { OverviewCardHeader } from "./overview-card-header";

export interface RecordingItem {
    name: string;
    status: string;
    statusType: "uploaded" | "uploading";
}

interface RecordingsCardProps {
    title: string;
    description: string;
    items: RecordingItem[];
}

const statusStyles = {
    uploaded: {
        badge: "bg-[#EFF6F2] text-[#278566]",
        dot: "bg-[#16845F]",
    },
    uploading: {
        badge: "bg-[#F0F3FA] text-[#31549B]",
        dot: "bg-[#31549B]",
    },
};

export function RecordingsCard({
    title,
    description,
    items,
}: RecordingsCardProps) {
    return (
        <OverviewCard className="h-full min-h-[350px] rounded-[20px] p-6">
            <OverviewCardHeader
                icon={VideoIcon}
                title={title}
                description={description}
                color="green"
            />

            {/* Recordings */}
            <div className="mt-12 space-y-5">
                {items.map((item) => {
                    const styles = statusStyles[item.statusType];

                    return (
                        <div
                            key={item.name}
                            className="flex items-center justify-between gap-3"
                        >
                            <span className="min-w-0 truncate text-base font-medium text-[#171717]">
                                {item.name}
                            </span>

                            <span
                                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${styles.badge}`}
                            >
                                <span
                                    className={`size-1.5 rounded-full ${styles.dot}`}
                                />
                                {item.status}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* Upload Progress */}
            <div className="mt-7 h-[6px] w-full overflow-hidden rounded-full bg-[#C9C9C9]">
                <div className="h-full w-[46%] rounded-full bg-gradient-to-r from-[#8065F6] via-[#477FEF] to-[#18A9D0]" />
            </div>
        </OverviewCard>
    );
}
