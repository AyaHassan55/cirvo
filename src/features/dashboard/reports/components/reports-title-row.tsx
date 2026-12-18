import { getTranslations } from "next-intl/server";

/**
 * Page heading (Figma "Frame 367"): 32px/38 Inter Bold title over the 16px/22
 * Inter Regular subtitle, 12px apart.
 */
export async function ReportsTitleRow() {
    const t = await getTranslations("dashboard");

    return (
        <div className="flex flex-col gap-3">
            <h1 className="font-inter text-32 font-bold leading-[38px] text-gray-950">
                {t("reports.page.title")}
            </h1>
            <p className="font-inter text-16 leading-[22px] text-gray-400">
                {t("reports.page.subtitle")}
            </p>
        </div>
    );
}
