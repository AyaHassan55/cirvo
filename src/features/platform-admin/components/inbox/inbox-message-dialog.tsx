"use client";

import { useLocale, useTranslations } from "next-intl";

import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { intlLocale } from "@/features/dashboard/shared/config/dates";
import { PlatformStatusBadge } from "@/features/platform-admin/components/shared/platform-status-badge";
import type { PlatformInboxMessage } from "@/features/platform-admin/types";

interface InboxMessageDialogProps {
    message: PlatformInboxMessage | null;
    onClose: () => void;
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col gap-0.5">
            <span className="text-12 text-gray-400">{label}</span>
            <span className="text-14 text-gray-950 break-words">{value}</span>
        </div>
    );
}

/** Read-only dialog showing the full contact message details. */
export function InboxMessageDialog({
    message,
    onClose,
}: InboxMessageDialogProps) {
    const t = useTranslations("dashboardPlatformAdmin");
    const locale = useLocale();

    const received = message?.created_at
        ? new Intl.DateTimeFormat(intlLocale(locale), {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
          }).format(new Date(message.created_at))
        : "—";

    return (
        <Dialog
            open={Boolean(message)}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent size="md">
                <DialogHeader>
                    <DialogTitle>{t("inbox.detailsTitle")}</DialogTitle>
                    <DialogDescription>
                        {message ? `${message.name} · ${received}` : ""}
                    </DialogDescription>
                </DialogHeader>
                <DialogBody className="flex flex-col gap-4">
                    {message ? (
                        <>
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-14 font-semibold text-gray-950">
                                    {message.name}
                                </span>
                                <PlatformStatusBadge
                                    status={message.handled ? "handled" : "open"}
                                />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <DetailRow
                                    label={t("inbox.email")}
                                    value={message.email || "—"}
                                />
                                <DetailRow
                                    label={t("inbox.phone")}
                                    value={message.phone || "—"}
                                />
                                <DetailRow
                                    label={t("inbox.columns.organization")}
                                    value={message.organization || "—"}
                                />
                                <DetailRow
                                    label={t("inbox.teamSize")}
                                    value={message.team_size || "—"}
                                />
                                <DetailRow
                                    label={t("inbox.locale")}
                                    value={message.locale || "—"}
                                />
                                <DetailRow
                                    label={t("inbox.columns.received")}
                                    value={received}
                                />
                            </div>
                            <DetailRow
                                label={t("inbox.message")}
                                value={message.message || "—"}
                            />
                        </>
                    ) : null}
                </DialogBody>
            </DialogContent>
        </Dialog>
    );
}
