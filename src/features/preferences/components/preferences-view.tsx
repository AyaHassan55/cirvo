import type { PreferencesViewProps } from "../types";
import { PreferencesCard } from "./preferences-card";
import { PreferencesDangerZone } from "./preferences-danger-zone";

/**
 * Reusable preferences body (Figma node 360-18723): a two-column card
 * grid — stacked below `lg`, cards keep their natural height — with an
 * optional full-width danger zone under it. Every string and value is
 * supplied through props so any dashboard can embed it unchanged.
 */
export function PreferencesView({ sections, dangerZone }: PreferencesViewProps) {
    return (
        <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
                {sections.map((section) => (
                    <PreferencesCard key={section.id} section={section} />
                ))}
            </div>

            {dangerZone && <PreferencesDangerZone dangerZone={dangerZone} />}
        </div>
    );
}
