import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { DRIVE_CONNECTION } from "../data/recordings-data";
import { DriveIcon } from "./drive-icon";
import { UploadStatusPill } from "./upload-status-pill";

const OUTLINE_BUTTON_CLASS =
    "h-10 rounded-[8px] border-gray-300 bg-card px-4 font-manrope text-base font-medium leading-none text-gray-400";

/**
 * Recordings · Google Drive connection card (Figma 360:21583, top card).
 * Shows the connected account, destination folder, status pill and folder /
 * disconnect actions. Shared across Admin, Mentor and Student dashboards.
 */
export async function DriveConnectionCard() {
    const t = await getTranslations("dashboard");

    return (
        <div className="flex min-h-[138px] flex-wrap items-center gap-3.5 rounded-24 border border-dashboard-students-border bg-card p-[18px]">
            <span
                aria-hidden
                className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-dashboard-recordings-tile"
            >
                <DriveIcon className="size-5 text-dashboard-chart-blue" />
            </span>

            <div className="flex min-w-[220px] flex-1 flex-col gap-[3px]">
                <span className="font-inter text-14 leading-5 font-medium text-gray-950">
                    {t("recordings.drive.title")}
                </span>
                <span className="font-inter text-14 leading-5 text-gray-400">
                    <span dir="ltr">{DRIVE_CONNECTION.account}</span>
                    <span aria-hidden className="mx-1 inline-block rtl:-scale-x-100">
                        →
                    </span>
                    <span dir="ltr">{DRIVE_CONNECTION.folderPath}</span>
                </span>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
                <UploadStatusPill tone="success" className="h-[27px]">
                    {t("recordings.drive.connected")}
                </UploadStatusPill>
                <div className="flex flex-wrap items-center gap-3.5">
                    <Button
                        type="button"
                        variant="outline"
                        className={cn(OUTLINE_BUTTON_CLASS, "min-w-[152px]")}
                    >
                        {t("recordings.drive.changeFolder")}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        className={cn(OUTLINE_BUTTON_CLASS, "min-w-[129px]")}
                    >
                        {t("recordings.drive.disconnect")}
                    </Button>
                </div>
            </div>
        </div>
    );
}
