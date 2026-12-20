import { useTranslations } from "next-intl";

export function AccessLinksNote() {
    const t = useTranslations("dashboardAdminAccessLink");

    return (
        <div className="rounded-[12px] border border-[#C9DCE6] bg-[#EDF7FB] px-3 py-3.5 sm:px-4">
            <p className="font-inter text-xs leading-[18px] text-[#82909A]">
                {t("note")}
            </p>
        </div>
    );
}