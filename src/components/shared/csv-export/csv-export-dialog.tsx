"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

export interface CsvExportLabels {
    /** Modal heading, e.g. "CSV ready". */
    title: string;
    /** Modal subtitle under the heading. */
    subtitle: string;
    /** Close button label. */
    close: string;
    /** Copy button label, e.g. "Copy CV". */
    copy: string;
    /** Region label for the scrollable CSV preview. */
    previewLabel: string;
    /** Announced copy success (screen-reader only). */
    success: string;
    /** Announced copy failure (screen-reader only). */
    error: string;
    /** Accessible label for the scroll-up control. */
    scrollUpLabel: string;
    /** Accessible label for the scroll-down control. */
    scrollDownLabel: string;
    /** Accessible label for the close control. */
    closeLabel: string;
}

export interface CsvExportDialogProps {
    open: boolean;
    onClose: () => void;
    /** The CSV payload shown in the preview and written to the clipboard. */
    csv: string;
    labels: CsvExportLabels;
    /** Screen-reader-only live-region content (copy feedback). */
    status?: ReactNode;
    /** Invoked after a successful clipboard write. */
    onCopied?: () => void;
    /** Invoked when the clipboard write fails. */
    onCopyError?: () => void;
}

/** Inline stroked chevron (matches the 13px design glyph, not a lucide icon). */
function Chevron({ up = false }: { up?: boolean }) {
    return (
        <svg
            aria-hidden
            viewBox="0 0 13 13"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[13px] w-[13px]"
        >
            <path d={up ? "m3 8 3.5-3.5L10 8" : "m3 5 3.5 3.5L10 5"} />
        </svg>
    );
}

const COPY_GRADIENT = "linear-gradient(90deg, #7e68ff 0%, #1aa5d3 50%, #2f8bff 100%)";
const SCROLL_STEP_PX = 60;

/**
 * CSV export dialog (Figma node 360:19469): a light veil over the page and a
 * 640×568 modal with title, scrollable read-only CSV preview (custom rail
 * scrollbar) and Close / Copy CV actions. Presentational — the caller supplies
 * the CSV string and every label, so no feature text is hardcoded here.
 */
export function CsvExportDialog({
    open,
    onClose,
    csv,
    labels,
    status,
    onCopied,
    onCopyError,
}: CsvExportDialogProps) {
    const titleId = useId();
    const subtitleId = useId();
    const dialogRef = useRef<HTMLDivElement>(null);
    const previewRef = useRef<HTMLDivElement>(null);
    const openerRef = useRef<HTMLElement | null>(null);
    const onCloseRef = useRef(onClose);
    const [thumb, setThumb] = useState({ height: 87, top: 0 });

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    const updateThumb = useCallback(() => {
        const el = previewRef.current;
        if (!el) return;
        const { scrollHeight, clientHeight, scrollTop } = el;
        if (scrollHeight <= clientHeight + 1) {
            setThumb({ height: clientHeight, top: 0 });
            return;
        }
        const height = Math.max(40, (clientHeight / scrollHeight) * clientHeight);
        const top = ((clientHeight - height) / (scrollHeight - clientHeight)) * scrollTop;
        setThumb({ height, top });
    }, []);

    // Remember the opener, lock page scroll, close on Escape, restore focus.
    useEffect(() => {
        if (!open) return undefined;
        openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onCloseRef.current();
        };
        document.addEventListener("keydown", onKeyDown);
        updateThumb();

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
            openerRef.current?.focus();
        };
    }, [open, updateThumb]);

    const scrollBy = (delta: number) => {
        previewRef.current?.scrollBy({ top: delta });
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(csv);
            onCopied?.();
        } catch {
            onCopyError?.();
        }
    };

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#f2f2f3]/75 p-4"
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
                className="flex h-[568px] max-h-[calc(100dvh-32px)] w-[640px] max-w-full flex-col gap-6 rounded-24 bg-white p-6 outline-none"
            >
                {/* Header */}
                <div className="flex shrink-0 flex-col gap-3">
                    <h2 id={titleId} className="font-inter text-24 font-bold leading-[30px] text-gray-950">
                        {labels.title}
                    </h2>
                    <p id={subtitleId} className="font-inter text-16 leading-[22px] text-gray-400">
                        {labels.subtitle}
                    </p>
                </div>

                {/* CSV preview */}
                <div className="flex min-h-0 flex-1 flex-col rounded-[18px] bg-[#f2f2f3] p-6">
                    <div className="flex h-full min-h-0 gap-8">
                        <div
                            ref={previewRef}
                            role="region"
                            aria-label={labels.previewLabel}
                            tabIndex={0}
                            onScroll={updateThumb}
                            className="min-w-0 flex-1 overflow-y-auto font-inter text-14 leading-5 break-words text-black outline-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            {csv}
                        </div>

                        {/* Custom scrollbar rail: 15px white, chevrons + thumb */}
                        <div className="flex w-[15px] shrink-0 flex-col items-center gap-0.5 bg-white px-px py-0.5">
                            <button
                                type="button"
                                aria-label={labels.scrollUpLabel}
                                tabIndex={-1}
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => scrollBy(-SCROLL_STEP_PX)}
                                className="grid h-[13px] w-[13px] shrink-0 place-items-center text-[#9fa3ad] transition-colors hover:text-gray-950"
                            >
                                <Chevron up />
                            </button>
                            <div className="relative min-h-0 w-[13px] flex-1">
                                <div
                                    className="absolute left-0 w-[13px] rounded-full bg-[#c3c6ca]"
                                    style={{ height: `${thumb.height}px`, top: `${thumb.top}px` }}
                                />
                            </div>
                            <button
                                type="button"
                                aria-label={labels.scrollDownLabel}
                                tabIndex={-1}
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => scrollBy(SCROLL_STEP_PX)}
                                className="grid h-[13px] w-[13px] shrink-0 place-items-center text-[#9fa3ad] transition-colors hover:text-gray-950"
                            >
                                <Chevron />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex shrink-0 items-center justify-end gap-6">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={labels.closeLabel}
                        className="h-10 rounded-lg border border-[#9fa3ad] px-4 font-pjs text-14 font-semibold leading-none text-gray-400 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                    >
                        {labels.close}
                    </button>
                    <button
                        type="button"
                        onClick={handleCopy}
                        className="h-10 rounded-lg px-4 font-pjs text-14 font-semibold leading-none text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                        style={{ backgroundImage: COPY_GRADIENT }}
                    >
                        {labels.copy}
                    </button>
                </div>

                {/* Copy feedback — announced, never visually invented. */}
                <div aria-live="polite" className="sr-only">
                    {status}
                </div>
            </div>
        </div>
    );
}
