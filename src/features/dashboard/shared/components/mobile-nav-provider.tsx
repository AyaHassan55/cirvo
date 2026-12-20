"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

interface MobileNavContextValue {
    isOpen: boolean;
    open: () => void;
    close: () => void;
}

const MobileNavContext = createContext<MobileNavContextValue | null>(null);

/** Shared state between the header hamburger trigger and the mobile drawer. */
export function MobileNavProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);

    const value = useMemo<MobileNavContextValue>(
        () => ({
            isOpen,
            open: () => setIsOpen(true),
            close: () => setIsOpen(false),
        }),
        [isOpen],
    );

    return (
        <MobileNavContext.Provider value={value}>
            {children}
        </MobileNavContext.Provider>
    );
}

export function useMobileNav(): MobileNavContextValue {
    const context = useContext(MobileNavContext);
    if (!context) {
        throw new Error("useMobileNav must be used within a MobileNavProvider");
    }
    return context;
}
