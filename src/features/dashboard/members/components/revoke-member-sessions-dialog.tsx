"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

import { useRevokeMemberSessions } from "../hooks/use-revoke-member-sessions";
import type { Member } from "../types";
import { MEMBER_REASON_MAX_LENGTH } from "../schemas/member.schema";

interface RevokeMemberSessionsDialogProps {
    member: Member;
    onClose: () => void;
}

export function RevokeMemberSessionsDialog({ member, onClose }: RevokeMemberSessionsDialogProps) {
    const t = useTranslations("dashboard.members.revoke");
    const tFeedback = useTranslations("dashboard.members.feedback");
    const [reason, setReason] = useState("");
    const [formError, setFormError] = useState<string | null>(null);
    const { revokeSessions, isPending } = useRevokeMemberSessions(member.id);

    const submit = async () => {
        setFormError(null);
        try {
            await revokeSessions(reason.trim() ? { reason: reason.trim() } : {});
            onClose();
        } catch {
            setFormError(tFeedback("revokeFailed"));
        }
    };

    return (
        <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
            <DialogContent
                size="sm"
                className="gap-0"
                showCloseButton={!isPending}
            >
                <DialogHeader>
                    <DialogTitle>{t("title")}</DialogTitle>
                    <DialogDescription>
                        {t("description", { name: member.user.name })}
                    </DialogDescription>
                </DialogHeader>
                <DialogBody className="grid gap-4">
                <div className="grid gap-2">
                    <label htmlFor="revoke-reason" className="font-pjs text-14 font-semibold">{t("reason")}</label>
                    <Textarea
                        id="revoke-reason"
                        value={reason}
                        maxLength={MEMBER_REASON_MAX_LENGTH}
                        onChange={(event) => setReason(event.target.value)}
                        disabled={isPending}
                        placeholder={t("reasonPlaceholder")}
                        className="min-h-24"
                    />
                    <p className="text-end text-12 text-gray-400">{reason.length}/{MEMBER_REASON_MAX_LENGTH}</p>
                </div>
                {formError ? <p role="alert" className="text-14 text-destructive">{formError}</p> : null}
                </DialogBody>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>{t("cancel")}</Button>
                    <Button type="button" variant="destructive" onClick={() => void submit()} isLoading={isPending}>
                        {t("confirm")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
