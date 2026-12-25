"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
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

export interface CsvExportLabels {
   
    title: string;
    
    subtitle: string;
    
    close: string;
  
    copy: string;
   
    previewLabel: string;
   
    success: string;
  
    error: string;
    
    scrollUpLabel: string;
 
    scrollDownLabel: string;
    
    closeLabel: string;
}

export interface CsvExportDialogProps {
    open: boolean;
    onClose: () => void;
   
    csv: string;
    labels: CsvExportLabels;
    
    status?: ReactNode;
   
    onCopied?: () => void;
   
    onCopyError?: () => void;
}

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
            className="h-3.25 w-3.25"
        >
            <path d={up ? "m3 8 3.5-3.5L10 8" : "m3 5 3.5 3.5L10 5"} />
        </svg>
    );
}

const SCROLL_STEP_PX = 60;

export function CsvExportDialog({
    open,
    onClose,
    csv,
    labels,
    status,
    onCopied,
    onCopyError,
}: CsvExportDialogProps) {
    const previewRef = useRef<HTMLDivElement>(null);
    const [thumb, setThumb] = useState({ height: 87, top: 0 });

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

    useEffect(() => {
        if (open) updateThumb();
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

    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <DialogContent size="lg" className="h-[min(38rem,88dvh)] gap-0">
                <DialogHeader>
                    <DialogTitle>{labels.title}</DialogTitle>
                    <DialogDescription>{labels.subtitle}</DialogDescription>
                </DialogHeader>
                <DialogBody className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    <div className="flex min-h-0 flex-1 flex-col rounded-xl bg-muted p-4 sm:p-5">
                        <div className="flex min-h-0 flex-1 gap-4 sm:gap-6">
                            <div
                                ref={previewRef}
                                role="region"
                                aria-label={labels.previewLabel}
                                tabIndex={0}
                                onScroll={updateThumb}
                                className="min-w-0 flex-1 overflow-y-auto text-sm leading-5 wrap-break-word text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
                            >
                                {csv}
                            </div>

                            <div className="flex w-4 shrink-0 flex-col items-center gap-0.5 bg-background px-px py-0.5">
                                <button
                                    type="button"
                                    aria-label={labels.scrollUpLabel}
                                    onClick={() => scrollBy(-SCROLL_STEP_PX)}
                                    className="grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                                >
                                    <Chevron up />
                                </button>
                                <div className="relative min-h-0 w-3.25 flex-1">
                                    <div
                                        className="absolute start-0 w-3.25 rounded-full bg-muted-foreground/50"
                                        style={{ height: `${thumb.height}px`, top: `${thumb.top}px` }}
                                    />
                                </div>
                                <button
                                    type="button"
                                    aria-label={labels.scrollDownLabel}
                                    onClick={() => scrollBy(SCROLL_STEP_PX)}
                                    className="grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                                >
                                    <Chevron />
                                </button>
                            </div>
                        </div>
                    </div>
                </DialogBody>
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        aria-label={labels.closeLabel}
                    >
                        {labels.close}
                    </Button>
                    <Button type="button" onClick={() => void handleCopy()}>
                        {labels.copy}
                    </Button>
                    <div aria-live="polite" className="sr-only">
                        {status}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
