"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import Link from "next/link";




export function CreateLinkButton() {
    const t = useTranslations("dashboardAdminAccessLink");
    const [open, setOpen] = useState(false);

    return (

        <Button
            asChild
            variant="gradient"
            size="lg"
            className="h-11! min-w-46.25 gap-2 rounded-8 px-4 font-manrope text-lg font-medium leading-none text-white"
        >
            <Link href="/dashboard/office">
                <Plus aria-hidden className="size-6" />
                <span> {t('createLink')}</span>
            </Link>
        </Button>


    );
}
