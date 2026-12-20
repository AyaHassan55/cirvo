"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { InviteMembersDialog } from "./invite-members-dialog";


export function MembersInviteButton() {
    const t = useTranslations("dashboard");
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                variant="gradient"
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen(true)}
                className="h-10 min-w-46.25 gap-2 rounded-8 px-4 font-pjs text-14 text-white leading-none font-semibold"
            >
                <Plus aria-hidden className="size-6" />
                {t("members.invite")}
            </Button>
            {open && <InviteMembersDialog onClose={() => setOpen(false)} />}
        </>
    );
}
