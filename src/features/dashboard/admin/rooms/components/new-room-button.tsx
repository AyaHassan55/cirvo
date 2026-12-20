import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export async function NewRoomButton() {
    const t = await getTranslations("dashboardAdminRooms");

    return (
        <Button
            type="button"
            variant="gradient"
            className="h-10 cursor-pointer min-w-[149px] font-manrope rounded-[8px] px-4  text-lg font-medium leading-[28px] text-white"
        >
            <Plus className="text-white" />
            {t("newRoom")}
        </Button>
    );
}
