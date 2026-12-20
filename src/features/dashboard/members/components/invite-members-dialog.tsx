"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

const PHONE_LINE_PATTERN = /^\+?[0-9\s()-]+$/;

function isValidPhoneLine(line: string): boolean {
    if (!PHONE_LINE_PATTERN.test(line)) return false;
    const digits = line.replace(/\D/g, "").length;
    return digits >= 7 && digits <= 15;
}

interface InviteMembersDialogProps {
    onClose: () => void;
}

/**
 * "Invite members" dialog (Figma 360:21042): one phone number per line and
 * the SMS invite note. Follows the `NewScheduleDialog` / `CsvExportDialog`
 * pattern for overlay, focus, Escape, scroll lock and focus restore.
 */
export function InviteMembersDialog({ onClose }: InviteMembersDialogProps) {
    const t = useTranslations("dashboard");
    const titleId = useId();
    const subtitleId = useId();
    const phonesId = useId();
    const errorId = useId();
    const dialogRef = useRef<HTMLDivElement>(null);
    const openerRef = useRef<HTMLElement | null>(null);
    const onCloseRef = useRef(onClose);
    const [phones, setPhones] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        openerRef.current =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onCloseRef.current();
        };
        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
            openerRef.current?.focus();
        };
    }, []);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const lines = phones
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);

        if (lines.length === 0) {
            setError(t("members.dialog.errors.phones"));
            return;
        }
        if (lines.some((line) => !isValidPhoneLine(line))) {
            setError(t("members.dialog.errors.invalid"));
            return;
        }

        setError(null);
        toast.success(t("members.dialog.sent"));
        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex justify-center overflow-y-auto bg-gray-50/75 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={subtitleId}
                tabIndex={-1}
                className="my-auto flex min-h-[399px] w-full max-w-[635px] flex-col justify-center rounded-24 bg-card p-6 outline-none"
            >
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex w-full flex-col gap-6"
                >
                    {/* Header */}
                    <div className="flex w-full flex-col gap-3">
                        <h2
                            id={titleId}
                            className="font-inter text-24 leading-7.5 font-bold text-gray-950"
                        >
                            {t("members.dialog.title")}
                        </h2>
                        <p
                            id={subtitleId}
                            className="font-inter text-16 leading-5.5 text-gray-400"
                        >
                            {t("members.dialog.subtitle")}
                        </p>
                    </div>

                    {/* Phone numbers */}
                    <div className="flex w-full flex-col gap-2">
                        <label
                            htmlFor={phonesId}
                            className="font-pjs text-14 leading-5 font-semibold text-gray-950"
                        >
                            {t("members.dialog.label")}
                        </label>
                        <textarea
                            id={phonesId}
                            value={phones}
                            onChange={(event) => {
                                setPhones(event.target.value);
                                if (error) setError(null);
                            }}
                            placeholder={t("members.dialog.placeholder")}
                            aria-invalid={Boolean(error)}
                            aria-describedby={error ? errorId : undefined}
                            className={`h-[113px] w-full resize-none rounded-[12px] border bg-card p-3.5 font-inter text-14 leading-5 font-semibold text-gray-950 outline-none transition-colors placeholder:text-gray-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ${
                                error
                                    ? "border-error-500"
                                    : "border-gray-400"
                            }`}
                        />
                        {error && (
                            <p
                                id={errorId}
                                role="alert"
                                className="text-12 leading-4 text-error-500"
                            >
                                {error}
                            </p>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex w-full flex-wrap items-center justify-end gap-4 sm:gap-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-10 min-w-[81px] rounded-8 border border-gray-300 px-4 font-pjs text-14 leading-none font-semibold text-gray-400 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                        >
                            {t("members.dialog.close")}
                        </button>
                        <Button
                            type="submit"
                            variant="gradient"
                            className="h-10 min-w-[160px] rounded-[8px] px-4 font-pjs text-14 leading-none font-semibold"
                        >
                            {t("members.dialog.send")}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
