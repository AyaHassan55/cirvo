import { Switch } from "@/components/ui/switch";

import type { PreferencesToggle } from "../types";

interface PreferencesToggleRowProps {
    toggle: PreferencesToggle;
}

/**
 * Settings row (Figma 360:18723): a 1px top divider, 12px vertical
 * padding, the label (± description) on the start side and the 36×20
 * switch on the end side. Rows keep the card's 14px vertical rhythm.
 */
export function PreferencesToggleRow({ toggle }: PreferencesToggleRowProps) {
    return (
        <div className="flex items-center justify-between gap-3.5 border-t border-dashboard-members-border py-3">
            <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-inter text-14 leading-5 text-gray-950">
                    {toggle.label}
                </span>

                {toggle.description && (
                    <span className="font-inter text-12 leading-4 text-gray-400">
                        {toggle.description}
                    </span>
                )}
            </div>

            <Switch
                defaultChecked={toggle.defaultChecked}
                disabled={toggle.disabled}
                aria-label={toggle.label}
            />
        </div>
    );
}
