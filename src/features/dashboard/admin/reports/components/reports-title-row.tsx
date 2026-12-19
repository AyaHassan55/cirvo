import { getTranslations } from "next-intl/server";


export async function ReportsTitleRow() {
    const t = await getTranslations("dashboard");

    return (
        <div className="flex flex-col gap-3">
            <h1 className="font-inter text-32 font-bold leading-9.5 text-gray-950">
                {t("reports.page.title")}
            </h1>
            <p className="font-inter text-16 leading-5.5 text-gray-400">
                {t("reports.page.subtitle")}
            </p>
        </div>
    );
}
