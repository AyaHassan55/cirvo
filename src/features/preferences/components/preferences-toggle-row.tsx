import { Switch } from "@/components/ui/switch";

import type { PreferencesToggle } from "../types";

interface PreferencesToggleRowProps {
    toggle: PreferencesToggle;
}


export function PreferencesToggleRow({ toggle }: PreferencesToggleRowProps) {
    const labelId = `pref-toggle-label-${toggle.id}`;
    const descriptionId = `pref-toggle-description-${toggle.id}`;

    return (
        <div className="flex items-center justify-between gap-3.5 border-t border-dashboard-members-border py-3">
            <div className="flex min-w-0 flex-col gap-0.5">
                <span
                    id={labelId}
                    className="font-inter text-14 leading-5 text-gray-950"
                >
                    {toggle.label}
                </span>

                {toggle.description && (
                    <span
                        id={descriptionId}
                        className="font-inter text-12 leading-4 text-gray-400"
                    >
                        {toggle.description}
                    </span>
                )}
            </div>

            <Switch
                id={`pref-toggle-${toggle.id}`}
                checked={toggle.checked}
                defaultChecked={toggle.defaultChecked}
                onCheckedChange={toggle.onCheckedChange}
                disabled={toggle.disabled}
                aria-labelledby={labelId}
                aria-describedby={
                    toggle.description ? descriptionId : undefined
                }
            />
        </div>
    );
}
