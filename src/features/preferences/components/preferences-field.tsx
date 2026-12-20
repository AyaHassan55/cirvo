import type { PreferencesField as PreferencesFieldData } from "../types";

interface PreferencesFieldProps {
    field: PreferencesFieldData;
}

/**
 * Labeled value box (Figma 360:18723): 14px label, 6px gap, then a
 * 48px bordered input with 14px/12px padding and a 16px medium value.
 * The value stays LTR because it holds technical content (timezones,
 * numbers, percentages) in both locales.
 */
export function PreferencesField({ field }: PreferencesFieldProps) {
    const inputId = `pref-${field.id}`;

    return (
        <div className="flex flex-col gap-1.5">
            <label
                htmlFor={inputId}
                className="font-inter text-14 leading-5 text-gray-400"
            >
                {field.label}
            </label>

            <input
                id={inputId}
                name={field.id}
                defaultValue={field.value}
                dir="ltr"
                className="h-12 w-full rounded-[12px] border border-gray-200 bg-gray-50 px-[14px] font-inter text-16 font-medium leading-5.5 text-gray-950 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
        </div>
    );
}
