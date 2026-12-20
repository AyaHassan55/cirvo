import type { PreferencesSection } from "../types";
import { PreferencesField } from "./preferences-field";
import { PreferencesToggleRow } from "./preferences-toggle-row";

interface PreferencesCardProps {
    section: PreferencesSection;
}

/**
 * White settings card (Figma 360:18723): 14px radius, 1px `gray-200`
 * border, 20px padding and a uniform 14px gap between every child.
 * Fields flow in a 2-column grid (12px column gap, 14px row gap) that
 * collapses to a single column below `sm`.
 */
export function PreferencesCard({ section }: PreferencesCardProps) {
    return (
        <section className="flex flex-col gap-3.5 rounded-[14px] border border-gray-200 bg-white p-5">
            <h2 className="font-inter text-16 font-semibold leading-5.5 text-gray-950">
                {section.title}
            </h2>

            {section.fields && section.fields.length > 0 && (
                <div className="grid grid-cols-1 gap-x-3 gap-y-3.5 sm:grid-cols-2">
                    {section.fields.map((field) => (
                        <PreferencesField key={field.id} field={field} />
                    ))}
                </div>
            )}

            {section.toggles.map((toggle) => (
                <PreferencesToggleRow key={toggle.id} toggle={toggle} />
            ))}
        </section>
    );
}
