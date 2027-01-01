"use client";

import { useState, type FormEvent } from "react";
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
import { useRejectPlatformOrganization } from "@/features/platform-admin/hooks/use-platform-organizations-mutations";
import type { PlatformOrganization } from "@/features/platform-admin/types";

interface RejectOrganizationDialogProps {
    organization: PlatformOrganization | null;
    onClose: () => void;
}

/** Dialog asking for a rejection reason before rejecting an organization. */
export function RejectOrganizationDialog({
    organization,
    onClose,
}: RejectOrganizationDialogProps) {
    if (!organization) return null;

    return (
        <RejectOrganizationForm
            key={organization.id}
            organization={organization}
            onClose={onClose}
        />
    );
}

function RejectOrganizationForm({
    organization,
    onClose,
}: {
    organization: PlatformOrganization;
    onClose: () => void;
}) {
    const t = useTranslations("dashboardPlatformAdmin");
    const rejectOrganization = useRejectPlatformOrganization();
    const [reason, setReason] = useState("");
    const [validationError, setValidationError] = useState<string | null>(null);

    const handleOpenChange = (open: boolean) => {
        if (!open && rejectOrganization.isPending) return;
        if (!open) onClose();
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!reason.trim()) {
            setValidationError(t("organizations.rejectReasonRequired"));
            return;
        }
        setValidationError(null);

        try {
            await rejectOrganization.mutateAsync({
                organizationId: organization.id,
                reason: reason.trim(),
            });
            onClose();
        } catch {
            // Error toast is shown by the mutation hook.
        }
    };

    return (
        <Dialog open onOpenChange={handleOpenChange}>
            <DialogContent size="md">
                <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
                    <DialogHeader>
                        <DialogTitle>{t("organizations.rejectTitle")}</DialogTitle>
                        <DialogDescription>
                            {t("organizations.rejectDescription", {
                                name: organization.name,
                            })}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogBody className="flex flex-col gap-2">
                        <label className="flex flex-col gap-1.5">
                            <span className="text-13 font-medium text-gray-700">
                                {t("organizations.rejectReason")}
                            </span>
                            <Textarea
                                value={reason}
                                onChange={(event) => setReason(event.target.value)}
                                placeholder={t("organizations.rejectReasonPlaceholder")}
                                rows={4}
                                autoFocus
                            />
                        </label>
                        {validationError ? (
                            <p role="alert" className="text-13 text-destructive">
                                {validationError}
                            </p>
                        ) : null}
                    </DialogBody>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                            disabled={rejectOrganization.isPending}
                        >
                            {t("common.cancel")}
                        </Button>
                        <Button
                            type="submit"
                            variant="destructive"
                            isLoading={rejectOrganization.isPending}
                            loadingText={t("organizations.rejecting")}
                        >
                            {t("organizations.reject")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
