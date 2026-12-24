"use client";

import { useEffect, useState } from "react";

export function useRetryCountdown(availableAt: number | null): number {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!availableAt) {
            return;
        }

        // Update asynchronously once the cooldown target is known so the
        // initial render shows an accurate remaining time even if this hook
        // has been mounted for a while.
        const immediate = window.setTimeout(() => setNow(Date.now()), 0);
        const timer = window.setInterval(() => {
            const current = Date.now();
            setNow(current);
            if (current >= availableAt) {
                window.clearInterval(timer);
            }
        }, 500);

        return () => {
            window.clearTimeout(immediate);
            window.clearInterval(timer);
        };
    }, [availableAt]);

    if (!availableAt) {
        return 0;
    }

    return Math.max(0, Math.ceil((availableAt - now) / 1000));
}
