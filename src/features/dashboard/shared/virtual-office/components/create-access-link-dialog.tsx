
"use client";

import { useState } from "react";
import { CalendarDays, Minus, Plus, Copy, Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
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

    if (!open) return null;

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
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 backdrop-blur-[3px] sm:p-6"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="access-link-title"
                className="my-auto w-full max-w-md animate-in fade-in zoom-in-95 duration-200 rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
            >
                <div className="mb-5 flex items-start justify-between gap-3">
                    <div>
                        <h2
                            id="access-link-title"
                            className="text-lg font-bold text-gray-950"
                        >
                            {t("title")}
                        </h2>

                        <p className="mt-1 text-xs leading-5 text-gray-400">
                            {t("description")}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t("close")}
                        className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                        <X size={19} />
                    </button>
                </div>

                {generatedLink ? (
                    <div className="space-y-4">
                        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950 p-4">
                            <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                                {t("linkCreated")}
                            </p>

                            <p className="mt-2 break-all text-xs text-emerald-700 dark:text-emerald-300">
                                {generatedLink}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleCopy}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-600"
                        >
                            {copied ? <Check size={16} /> : <Copy size={16} />}
                            {copied ? t("copied") : t("copyLink")}
                        </button>

                        <p className="text-xs text-amber-700 dark:text-amber-300">
                            {t("demoNotice")}
                        </p>

                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-500"
                        >
                            {t("close")}
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleCreateLink} className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="min-w-0 space-y-1.5">
                                <span className="text-xs font-medium text-gray-950">
                                    {t("type")}
                                </span>

                                <select
                                    value={settings.type}
                                    onChange={(event) =>
                                        updateSetting("type", event.target.value)
                                    }
                                    className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-primary-500"
                                >
                                    <option value="guest">{t("guest")}</option>
                                    <option value="student">{t("student")}</option>
                                    <option value="mentor">{t("mentor")}</option>
                                </select>
                            </label>

                            <label className="min-w-0 space-y-1.5">
                                <span className="text-xs font-medium text-gray-950">
                                    {t("room")}
                                </span>

                                <select
                                    value={settings.room}
                                    onChange={(event) =>
                                        updateSetting("room", event.target.value)
                                    }
                                    className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-primary-500"
                                >
                                    <option value="lobby">{t("lobby")}</option>
                                    <option value="studio-a">Studio A</option>
                                    <option value="studio-b">Studio B</option>
                                </select>
                            </label>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="space-y-1.5">
                                <span className="text-xs font-medium text-gray-950">
                                    {t("expires")}
                                </span>

                                <div className="relative">
                                    <CalendarDays
                                        size={16}
                                        className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        type="date"
                                        required
                                        value={settings.expiresAt}
                                        min={new Date().toISOString().split("T")[0]}
                                        onChange={(event) =>
                                            updateSetting("expiresAt", event.target.value)
                                        }
                                        className="h-10 w-full rounded-lg border border-gray-200 bg-white ps-9 pe-2 text-xs outline-none focus:border-primary-500"
                                    />
                                </div>
                            </label>

                            <div className="space-y-1.5">
                                <span className="text-xs font-medium text-gray-950">
                                    {t("participantCap")}
                                </span>

                                <div className="flex h-10 items-center justify-between rounded-lg border border-gray-200 px-2">
                                    <button
                                        type="button"
                                        disabled={settings.participantCap <= 1}
                                        onClick={() =>
                                            updateSetting(
                                                "participantCap",
                                                settings.participantCap - 1,
                                            )
                                        }
                                        className="rounded p-1 hover:bg-gray-100 disabled:opacity-30"
                                    >
                                        <Minus size={15} />
                                    </button>

                                    <span className="text-sm font-semibold">
                                        {settings.participantCap}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={settings.participantCap >= 100}
                                        onClick={() =>
                                            updateSetting(
                                                "participantCap",
                                                settings.participantCap + 1,
                                            )
                                        }
                                        className="rounded p-1 hover:bg-gray-100 disabled:opacity-30"
                                    >
                                        <Plus size={15} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="divide-y divide-gray-100">
                            {toggleItems.map(({ key, label }) => (
                                <label
                                    key={key}
                                    className="flex min-h-10 cursor-pointer items-center justify-between gap-3 py-2"
                                >
                                    <span className="text-sm font-medium text-gray-950">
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

                                    <span className="relative h-5 w-9 shrink-0 rounded-full bg-gray-300 transition-colors peer-checked:bg-primary-500 after:absolute after:start-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-500 rtl:peer-checked:after:-translate-x-4" />
                                </label>
                            ))}
                        </div>

                        <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-50"
                            >
                                {t("cancel")}
                            </button>

                            <button
                                type="submit"
                                className="rounded-lg bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
                            >
                                {t("createLink")}
                            </button>
                        </div>
                    </form>
                )}
            </section>
        </div>
    );
}