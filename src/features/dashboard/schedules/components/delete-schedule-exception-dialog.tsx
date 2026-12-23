"use client";

import { useRef, useState } from "react";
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

import { useDeleteScheduleException } from "../hooks/use-delete-schedule-exception";
import type { ScheduleExceptionResource } from "../types";

interface DeleteScheduleExceptionDialogProps {
    organizationId: string;
    exception: ScheduleExceptionResource;
    onClose: () => void;
}

export function DeleteScheduleExceptionDialog({
    organizationId,
    exception,
    onClose,
}: DeleteScheduleExceptionDialogProps) {
    const t = useTranslations("dashboard.schedules");
    const [error, setError] = useState<string | null>(null);
    const submitting = useRef(false);
    const { deleteScheduleException, isPending } =
        useDeleteScheduleException(organizationId, exception.id);

    const submit = async () => {
        if (submitting.current) return;
        submitting.current = true;
        setError(null);
        try {
            await deleteScheduleException();
            onClose();
        } catch {
            setError(t("feedback.exceptionDeleteFailed"));
        } finally {
            submitting.current = false;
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
                    <DialogTitle>{t("exceptions.deleteTitle")}</DialogTitle>
                    <DialogDescription>
                        {t("exceptions.deleteDescription", {
                            kind: t(`exceptions.kinds.${exception.kind}`),
                            from: exception.startsOn,
                            to: exception.endsOn,
                        })}
                    </DialogDescription>
                </DialogHeader>
                {error ? (
                    <DialogBody>
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    </DialogBody>
                ) : null}
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isPending}
                        onClick={onClose}
                    >
                        {t("dialog.cancel")}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        isLoading={isPending}
                        onClick={() => void submit()}
                    >
                        {t("exceptions.delete")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
