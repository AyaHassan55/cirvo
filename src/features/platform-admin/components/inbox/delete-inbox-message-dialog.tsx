"use client";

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
import { useDeletePlatformInboxMessage } from "@/features/platform-admin/hooks/use-platform-inbox";
import type { PlatformInboxMessage } from "@/features/platform-admin/types";

interface DeleteInboxMessageDialogProps {
    message: PlatformInboxMessage | null;
    onClose: () => void;
}

/** Confirmation dialog for deleting a contact message. */
export function DeleteInboxMessageDialog({
    message,
    onClose,
}: DeleteInboxMessageDialogProps) {
    const t = useTranslations("dashboardPlatformAdmin");
    const deleteMessage = useDeletePlatformInboxMessage();

    const handleOpenChange = (open: boolean) => {
        if (!open && deleteMessage.isPending) return;
        if (!open) onClose();
    };

    const handleDelete = () => {
        if (!message) return;
        deleteMessage.mutate(message.id, {
            onSuccess: () => onClose(),
        });
    };

    return (
        <Dialog open={Boolean(message)} onOpenChange={handleOpenChange}>
            <DialogContent size="sm">
                <DialogHeader>
                    <DialogTitle>{t("inbox.deleteTitle")}</DialogTitle>
                    <DialogDescription>
                        {t("inbox.deleteDescription", {
                            name: message?.name ?? "",
                        })}
                    </DialogDescription>
                </DialogHeader>
                <DialogBody className="py-2" />
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleOpenChange(false)}
                        disabled={deleteMessage.isPending}
                    >
                        {t("common.cancel")}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={handleDelete}
                        isLoading={deleteMessage.isPending}
                        loadingText={t("inbox.deleting")}
                    >
                        {t("inbox.delete")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
