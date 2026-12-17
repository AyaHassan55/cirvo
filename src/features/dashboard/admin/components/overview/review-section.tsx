import { getTranslations } from "next-intl/server";

import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { getReviewItems, type ReviewItem, type ReviewStatus } from "../../data/overview-data";

const statusStyles: Record<
    ReviewStatus,
    { pillBg: string; dotColor: string; textColor: string }
> = {
    pendingReview: {
        pillBg: "var(--info-50)",
        dotColor: "var(--info-600)",
        textColor: "var(--info-600)",
    },
    partial: {
        pillBg: "var(--info-50)",
        dotColor: "var(--info-600)",
        textColor: "var(--info-600)",
    },
    late: {
        pillBg: "var(--warning-50)",
        dotColor: "var(--warning-500)",
        textColor: "var(--warning-500)",
    },
    absent: {
        pillBg: "var(--error-50)",
        dotColor: "var(--error-500)",
        textColor: "var(--error-500)",
    },
};

const statusLabelKeys: Record<ReviewStatus, string> = {
    pendingReview: "review.status.pendingReview",
    partial: "review.status.partial",
    late: "review.status.late",
    absent: "review.status.absent",
};

interface ReviewCardProps {
    items: ReviewItem[];
}

async function ReviewCardContent({ items }: ReviewCardProps) {
    const t = await getTranslations("dashboard");

    return (
        <section className="flex h-full flex-col gap-6 rounded-[24px] border border-gray-200 bg-card px-4 py-6 font-inter">
            <div className="flex items-center justify-between">
                <h2 className="text-20 font-bold leading-6 text-gray-950">
                    {t("review.title")}
                </h2>
                <button
                    type="button"
                    className="text-12 leading-4 text-dashboard-chart-blue transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashboard-chart-blue"
                >
                    {t("review.openAll")}
                </button>
            </div>

            <ul className="flex flex-col gap-6">
                {items.map((item) => {
                    const styles = statusStyles[item.status];
                    return (
                        <li key={item.id} className="flex items-start gap-2">
                            <span
                                aria-hidden
                                className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full text-14 font-bold text-gray-50"
                                style={{ backgroundColor: item.avatarBg }}
                            >
                                {item.initials}
                            </span>
                            <span className="flex min-w-0 flex-col gap-1">
                                <span
                                    className="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 font-readex text-12-5 font-medium leading-4"
                                    style={{
                                        backgroundColor: styles.pillBg,
                                        color: styles.textColor,
                                    }}
                                >
                                    <span
                                        aria-hidden
                                        className="h-1.5 w-1.5 rounded-full"
                                        style={{ backgroundColor: styles.dotColor }}
                                    />
                                    {t(statusLabelKeys[item.status])}
                                </span>
                                <span className="text-16 font-bold leading-[22px] text-gray-950">
                                    {item.name}
                                </span>
                                <span className="text-12 leading-4 text-gray-950">
                                    {t(item.detailKey)}
                                </span>
                            </span>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

/** Server wrapper: loads the pending review queue. */
export async function ReviewSection() {
    const items = await getReviewItems();

    return (
        <SectionFadeIn delay={0.05}>
            <ReviewCardContent items={items} />
        </SectionFadeIn>
    );
}
