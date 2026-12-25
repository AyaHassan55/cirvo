"use client";

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react";

interface MobileNavContextValue {
    isOpen: boolean;
    open: () => void;
    close: () => void;
}

const MobileNavContext = createContext<MobileNavContextValue | null>(null);

/** Shared state between the header hamburger trigger and the mobile drawer. */
export function MobileNavProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);

    // Stable identities: the drawer's route-change effect depends on `close`,
    // so recreating it on every render would close the drawer as soon as it opens.
    const open = useCallback(() => setIsOpen(true), []);
    const close = useCallback(() => setIsOpen(false), []);

    const value = useMemo<MobileNavContextValue>(
        () => ({ isOpen, open, close }),
        [isOpen, open, close],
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
