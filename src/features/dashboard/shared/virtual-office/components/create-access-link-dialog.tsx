
"use client";

import { useState } from "react";
import { CalendarDays, Minus, Plus, Copy, Check } from "lucide-react";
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
    const [generatedLink, setGeneratedLink] = useState("");
    const [copied, setCopied] = useState(false);

    const updateSetting = <K extends keyof AccessLinkSettings>(
        key: K,
        value: AccessLinkSettings[K],
    ) => {
        setSettings((current) => ({
            ...current,
            [key]: value,
        }));
    };

    const handleCreateLink = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        // Temporary UI demo only. Replace with the real API response.
        const demoLink = `${window.location.origin}/invite/demo`;

        setGeneratedLink(demoLink);
    };

    const handleCopy = async () => {
        if (!generatedLink) return;

        try {
            await navigator.clipboard.writeText(generatedLink);
            setCopied(true);
        } catch {
            setCopied(false);
        }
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
                {generatedLink ? (
                    <div className="grid gap-4">
                        <div className="rounded-xl border border-success-200 bg-success-50 p-4 dark:border-success-700 dark:bg-success-950">
                            <p className="text-sm font-semibold text-success-800 dark:text-success-300">
                                {t("linkCreated")}
                            </p>

                            <p className="mt-2 break-all text-xs text-success-700 dark:text-success-300">
                                {generatedLink}
                            </p>
                        </div>
                        <p className="text-xs text-warning-700 dark:text-warning-300">
                            {t("demoNotice")}
                        </p>
                    </div>
                ) : (
                    <form
                        id="create-access-link-form"
                        onSubmit={handleCreateLink}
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
                                        updateSetting("type", event.target.value)
                                    }
                                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <option value="guest">{t("guest")}</option>
                                    <option value="student">{t("student")}</option>
                                    <option value="mentor">{t("mentor")}</option>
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
                                        className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    />

                                    <input
                                        type="date"
                                        required
                                        value={settings.expiresAt}
                                        min={new Date().toISOString().split("T")[0]}
                                        onChange={(event) =>
                                            updateSetting("expiresAt", event.target.value)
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
                                        aria-label={t("decreaseParticipantCap")}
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
                                        aria-label={t("increaseParticipantCap")}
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
                                            updateSetting(key, event.target.checked)
                                        }
                                        className="peer sr-only"
                                    />

                                    <span className="relative h-5 w-9 shrink-0 rounded-full bg-muted-foreground/40 transition-colors peer-checked:bg-primary after:absolute after:start-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-background after:transition-transform peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring rtl:peer-checked:after:-translate-x-4" />
                                </label>
                            ))}
                        </div>
                    </form>
                )}
                </DialogBody>
                <DialogFooter>
                    {generatedLink ? (
                        <>
                            <Button type="button" variant="outline" onClick={onClose}>
                                {t("close")}
                            </Button>
                            <Button type="button" onClick={() => void handleCopy()}>
                                {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                                {copied ? t("copied") : t("copyLink")}
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button type="button" variant="outline" onClick={onClose}>
                                {t("cancel")}
                            </Button>
                            <Button type="submit" form="create-access-link-form">
                                {t("createLink")}
                            </Button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}