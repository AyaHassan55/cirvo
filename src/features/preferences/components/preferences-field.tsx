import { AppSelect } from "@/features/dashboard/shared/components/app-select";
import { cn } from "@/lib/utils";

import type { PreferencesField as PreferencesFieldData } from "../types";

interface PreferencesFieldProps {
    field: PreferencesFieldData;
}

const inputClassName =
    "h-12 w-full rounded-[12px] border border-gray-200 bg-gray-50 px-[14px] font-inter text-16 font-medium leading-5.5 text-gray-950 outline-none placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20";

/**
 * Labeled value box (Figma 360:18723): 14px label, 6px gap, then a
 * 48px bordered input with 14px/12px padding and a 16px medium value.
 * The value stays LTR because it holds technical content (timezones,
 * numbers, percentages) in both locales. Supports both the static
 * `defaultValue` usage and controlled form usage.
 */
export function PreferencesField({ field }: PreferencesFieldProps) {
    const inputId = `pref-${field.id}`;
    const errorId = `${inputId}-error`;
    const isControlled = field.onChange !== undefined;

    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <label
                htmlFor={inputId}
                className="font-inter text-14 leading-5 text-gray-400"
            >
                {field.label}
            </label>

            {field.kind === "select" ? (
                <div dir={field.dir ?? "ltr"}>
                    <AppSelect
                        options={field.options ?? []}
                        value={field.value}
                        onValueChange={(value) => field.onChange?.(value)}
                        ariaLabel={field.label}
                        placeholder={field.placeholder}
                        className="w-full"
                        triggerClassName={cn(
                            inputClassName,
                            "flex w-full items-center justify-between gap-1.5",
                        )}
                        contentClassName="max-h-72"
                        disabled={field.disabled}
                    />
                </div>
            ) : (
                <div className="relative flex w-full items-center">
                    <input
                        id={inputId}
                        name={field.name ?? field.id}
                        {...(isControlled
                            ? {
                                  value: field.value,
                                  onChange: (event) =>
                                      field.onChange?.(event.target.value),
                              }
                            : { defaultValue: field.value })}
                        dir={field.dir ?? "ltr"}
                        inputMode={field.inputMode}
                        placeholder={field.placeholder}
                        disabled={field.disabled}
                        aria-invalid={field.error ? true : undefined}
                        aria-describedby={field.error ? errorId : undefined}
                        className={cn(
                            inputClassName,
                            field.suffix && "pe-9",
                        )}
                    />

                    {field.suffix && (
                        <span
                            aria-hidden
                            className="pointer-events-none absolute inset-e-3 font-inter text-16 font-medium leading-5.5 text-gray-950"
                        >
                            {field.suffix}
                        </span>
                    )}
                </div>
            )}

            {field.error && (
                <p
                    id={errorId}
                    role="alert"
                    className="font-inter text-12 leading-4 text-destructive"
                >
                    {field.error}
                </p>
            )}
        </div>
    );
}
