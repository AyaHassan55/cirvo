"use client";

import { useState } from "react";
import { AlertTriangle, CalendarDays, Minus, Plus } from "lucide-react";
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

import type { AccessLinkSettings } from "../types/virtual-office.types";

interface CreateAccessLinkDialogProps {
    open: boolean;
    onClose: () => void;
}

const initialSettings: AccessLinkSettings = {
    type: "guest",
    room: "lobby",
    expiresAt: "",
    participantCap: 20,
    hostApproval: true,
    microphone: true,
    camera: true,
    screenShare: true,
    chat: true,
};

export function CreateAccessLinkDialog({
    open,
    onClose,
}: CreateAccessLinkDialogProps) {
    const t = useTranslations("dashboardCommon.virtualOffice.dialog");

    const [settings, setSettings] = useState(initialSettings);

    const updateSetting = <K extends keyof AccessLinkSettings>(
        key: K,
        value: AccessLinkSettings[K],
    ) => {
        setSettings((current) => ({
            ...current,
            [key]: value,
        }));
    };

    const toggleItems = [
        { key: "hostApproval", label: t("hostApproval") },
        { key: "microphone", label: t("microphone") },
        { key: "camera", label: t("camera") },
        { key: "screenShare", label: t("screenShare") },
        { key: "chat", label: t("chat") },
    ] as const;

    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <DialogContent size="md" className="gap-0">
                <DialogHeader>
                    <DialogTitle>{t("title")}</DialogTitle>
                    <DialogDescription>{t("description")}</DialogDescription>
                </DialogHeader>

                <DialogBody className="grid gap-4">
                    <div
                        role="status"
                        className="flex items-start gap-2.5 rounded-xl border border-warning-200 bg-warning-50 p-3 text-warning-800 dark:border-warning-700 dark:bg-warning-950 dark:text-warning-200"
                    >
                        <AlertTriangle
                            aria-hidden
                            className="mt-0.5 size-4 shrink-0"
                        />
                        <div className="min-w-0">
                            <p className="text-sm font-semibold">
                                {t("unavailableTitle")}
                            </p>
                            <p className="mt-1 text-xs leading-5">
                                {t("unavailableDescription")}
                            </p>
                        </div>
                    </div>

                    <form
                        id="create-access-link-form"
                        onSubmit={(event) => event.preventDefault()}
                        className="grid gap-4"
                    >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="min-w-0 space-y-1.5">
                                <span className="text-sm font-medium text-foreground">
                                    {t("type")}
                                </span>

                                <select
                                    value={settings.type}
                                    onChange={(event) =>
                                        updateSetting(
                                            "type",
                                            event.target.value as AccessLinkSettings["type"],
                                        )
                                    }
                                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <option value="private">{t("typePrivate")}</option>
                                    <option value="guest">{t("typeGuest")}</option>
                                    <option value="invite">{t("typeInvite")}</option>
                                    <option value="passwordless">{t("typePasswordless")}</option>
                                </select>
                            </label>

                            <label className="min-w-0 space-y-1.5">
                                <span className="text-sm font-medium text-foreground">
                                    {t("room")}
                                </span>

                                <select
                                    value={settings.room}
                                    onChange={(event) =>
                                        updateSetting("room", event.target.value)
                                    }
                                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <option value="lobby">{t("lobby")}</option>
                                    <option value="studio-a">Studio A</option>
                                    <option value="studio-b">Studio B</option>
                                </select>
                            </label>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="space-y-1.5">
                                <span className="text-sm font-medium text-foreground">
                                    {t("expires")}
                                </span>

                                <div className="relative">
                                    <CalendarDays
                                        size={16}
                                        aria-hidden
                                        className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    />

                                    <input
                                        type="date"
                                        required
                                        value={settings.expiresAt}
                                        min={
                                            new Date()
                                                .toISOString()
                                                .split("T")[0]
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "expiresAt",
                                                event.target.value,
                                            )
                                        }
                                        className="h-10 w-full rounded-lg border border-input bg-background ps-9 pe-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                </div>
                            </label>

                            <div className="space-y-1.5">
                                <span className="text-sm font-medium text-foreground">
                                    {t("participantCap")}
                                </span>

                                <div className="flex h-10 items-center justify-between rounded-lg border border-input px-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-xs"
                                        disabled={settings.participantCap <= 1}
                                        onClick={() =>
                                            updateSetting(
                                                "participantCap",
                                                settings.participantCap - 1,
                                            )
                                        }
                                        aria-label={t(
                                            "decreaseParticipantCap",
                                        )}
                                    >
                                        <Minus aria-hidden size={15} />
                                    </Button>

                                    <span className="text-sm font-semibold">
                                        {settings.participantCap}
                                    </span>

                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-xs"
                                        disabled={settings.participantCap >= 100}
                                        onClick={() =>
                                            updateSetting(
                                                "participantCap",
                                                settings.participantCap + 1,
                                            )
                                        }
                                        aria-label={t(
                                            "increaseParticipantCap",
                                        )}
                                    >
                                        <Plus aria-hidden size={15} />
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="divide-y divide-border">
                            {toggleItems.map(({ key, label }) => (
                                <label
                                    key={key}
                                    className="flex min-h-10 cursor-pointer items-center justify-between gap-3 py-2"
                                >
                                    <span className="text-sm font-medium text-foreground">
                                        {label}
                                    </span>

                                    <input
                                        type="checkbox"
                                        checked={settings[key]}
                                        onChange={(event) =>
                                            updateSetting(
                                                key,
                                                event.target.checked,
                                            )
                                        }
                                        className="peer sr-only"
                                    />

                                    <span className="relative h-5 w-9 shrink-0 rounded-full bg-muted-foreground/40 transition-colors peer-checked:bg-primary after:absolute after:start-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-background after:transition-transform peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring rtl:peer-checked:after:-translate-x-4" />
                                </label>
                            ))}
                        </div>
                    </form>
                </DialogBody>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t("cancel")}
                    </Button>
                    <Button
                        type="submit"
                        form="create-access-link-form"
                        disabled
                        title={t("unavailableTitle")}
                    >
                        {t("createLink")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}