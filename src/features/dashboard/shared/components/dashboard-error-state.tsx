"use client";

import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface DashboardErrorStateProps {
    title: string;
    message: string;
    retryLabel?: string;
    retryingLabel?: string;
    isRetrying?: boolean;
    onRetry?: () => void;
    className?: string;
}

export function DashboardErrorState({
    title,
    message,
    retryLabel,
    retryingLabel,
    isRetrying = false,
    onRetry,
    className,
}: DashboardErrorStateProps) {
    return (
        <div
            role="alert"
            className={`flex min-h-40 flex-col items-center justify-center gap-3 rounded-[14px] border border-dashboard-members-border bg-card px-4 py-8 text-center ${className ?? ""}`.trim()}
        >
            <p className="font-inter text-16 leading-5.5 font-semibold text-gray-950">
                {title}
            </p>
            <p className="max-w-md font-inter text-14 leading-5 text-gray-400">
                {message}
            </p>
            {onRetry && retryLabel ? (
                <Button
                    type="button"
                    variant="outline"
                    onClick={onRetry}
                    isLoading={isRetrying}
                    loadingText={retryingLabel}
                    className="gap-2"
                >
                    <RefreshCw aria-hidden className="size-4" />
                    {retryLabel}
                </Button>
            ) : null}
        </div>
    );
}
