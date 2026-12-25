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

import { useUpdateOrganizationMember } from "../hooks/use-update-organization-member";
import type { Member, MemberRole, MemberStatus } from "../types";
import { MEMBER_REASON_MAX_LENGTH } from "../schemas/member.schema";
import { AppSelect } from "../../shared/components/app-select";

interface EditMemberDialogProps {
    member: Member;
    onClose: () => void;
}

export function EditMemberDialog({ member, onClose }: EditMemberDialogProps) {
    const t = useTranslations("dashboard.members");
    const tFeedback = useTranslations("dashboard.members.feedback");
    const [role, setRole] = useState<MemberRole>(member.role);
    const [status, setStatus] = useState<MemberStatus>(
        member.status === "invited" ? "active" : member.status,
    );
    const [reason, setReason] = useState("");
    const [formError, setFormError] = useState<string | null>(null);
    const { updateMember, isPending } = useUpdateOrganizationMember(member.id);

    const submit = async () => {
        setFormError(null);
        const input = {
            ...(role !== member.role ? { role } : {}),
            ...(status !== member.status
                ? { status: status as "active" | "suspended" | "deactivated" }
                : {}),
            ...(reason.trim() ? { reason: reason.trim() } : {}),
        };
        try {
            await updateMember(input);
            onClose();
        } catch {
            setFormError(tFeedback("updateFailed"));
        }
    };

    return (
        <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
            <DialogContent
                size="md"
                className="gap-0"
                showCloseButton={!isPending}
            >
                <DialogHeader>
                    <DialogTitle>{t("edit.title")}</DialogTitle>
                    <DialogDescription>
                        {t("edit.subtitle", { name: member.user.name })}
                    </DialogDescription>
                </DialogHeader>

                <DialogBody className="grid gap-4">
                    <div className="grid gap-2">
                        <label className="font-pjs text-14 font-semibold">{t("edit.role")}</label>
                        <AppSelect
                            value={role}
                            onValueChange={(value) => setRole(value as MemberRole)}
                            ariaLabel={t("edit.role")}
                            options={[
                                { value: "admin", label: t("roles.admin") },
                                { value: "mentor", label: t("roles.mentor") },
                                { value: "student", label: t("roles.student") },
                            ]}
                            disabled={isPending}
                        />
                    </div>

                    <div className="grid gap-2">
                        <label className="font-pjs text-14 font-semibold">{t("edit.status")}</label>
                        <AppSelect
                            value={status}
                            onValueChange={(value) => setStatus(value as MemberStatus)}
                            ariaLabel={t("edit.status")}
                            options={[
                                { value: "active", label: t("status.active") },
                                { value: "suspended", label: t("status.suspended") },
                                { value: "deactivated", label: t("status.deactivated") },
                            ]}
                            disabled={isPending}
                        />
                    </div>

                    <div className="grid gap-2">
                        <label htmlFor="member-edit-reason" className="font-pjs text-14 font-semibold">
                            {t("edit.reason")}
                        </label>
                        <Textarea
                            id="member-edit-reason"
                            value={reason}
                            maxLength={MEMBER_REASON_MAX_LENGTH}
                            onChange={(event) => setReason(event.target.value)}
                            disabled={isPending}
                            placeholder={t("edit.reasonPlaceholder")}
                            className="min-h-24"
                        />
                        <p className="text-end text-12 text-gray-400">
                            {reason.length}/{MEMBER_REASON_MAX_LENGTH}
                        </p>
                </div>

                {formError ? <p role="alert" className="text-14 text-destructive">{formError}</p> : null}
                </DialogBody>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                        {t("dialog.close")}
                    </Button>
                    <Button
                        type="button"
                        variant="gradient"
                        onClick={() => void submit()}
                        isLoading={isPending}
                        disabled={
                            role === member.role &&
                            status ===
                                (member.status === "invited"
                                    ? "active"
                                    : member.status) &&
                            !reason.trim()
                        }
                    >
                        {t("edit.save")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
