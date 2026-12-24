"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

interface NewRoomButtonProps {
    onClick?: () => void;
    disabled?: boolean;
}

export function NewRoomButton({ onClick, disabled = false }: NewRoomButtonProps) {
    const t = useTranslations("dashboardAdminRooms");

    return (
        <Button
            type="button"
            variant="gradient"
            onClick={onClick}
            disabled={disabled}
            className="h-10 cursor-pointer min-w-[149px] rounded-[8px] px-4 font-manrope text-lg font-medium leading-[28px] text-white"
        >
            <Plus className="text-white" />
            {t("newRoom")}
        </Button>
    );
}
