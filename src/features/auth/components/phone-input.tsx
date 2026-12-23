"use client";

import { useMemo, useRef, useState } from "react";
import type { ClipboardEvent } from "react";
import type { CountryCode } from "libphonenumber-js";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown } from "lucide-react";

import {
    Command,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import {
    getCountryFromInternationalPhone,
    getSupportedCountries,
    limitPhoneInputLength,
    normalizePastedPhone,
} from "../utils/phone";

interface PhoneInputProps {
    value: string;
    onChange: (value: string) => void;
    countryCode: string;
    onCountryCodeChange: (value: CountryCode) => void;
    onBlur?: () => void;
    id?: string;
    name?: string;
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
    inputClassName?: string;
    countryButtonClassName?: string;
}

function CountryFlag({ countryCode }: { countryCode: CountryCode }) {
    const [failedCountryCode, setFailedCountryCode] = useState<CountryCode | null>(null);

    if (failedCountryCode === countryCode) {
        return (
            <span
                aria-hidden="true"
                className="flex aspect-[4/3] w-6 items-center justify-center rounded-sm bg-muted text-[9px] font-semibold text-muted-foreground"
            >
                {countryCode}
            </span>
        );
    }

    return (
        <span className="block aspect-[4/3] w-6 overflow-hidden rounded-sm bg-muted">
            <img
                src={`https://flagcdn.com/${countryCode.toLowerCase()}.svg`}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-contain"
                onError={() => setFailedCountryCode(countryCode)}
            />
        </span>
    );
}

export function PhoneInput({
    value,
    onChange,
    countryCode,
    onCountryCodeChange,
    onBlur,
    id = "phone",
    name,
    placeholder,
    disabled = false,
    invalid = false,
    inputClassName,
    countryButtonClassName,
}: PhoneInputProps) {
    const locale = useLocale();
    const t = useTranslations("auth.phoneInput");
    const inputRef = useRef<HTMLInputElement>(null);
    const countries = useMemo(() => getSupportedCountries(locale), [locale]);
    const [isOpen, setIsOpen] = useState(false);

    const selectedCountry =
        countries.find((country) => country.countryCode === countryCode) ??
        countries.find((country) => country.countryCode === "EG") ??
        countries[0];

    const applyPhoneValue = (nextValue: string) => {
        const limitedValue = limitPhoneInputLength(nextValue, countryCode);
        onChange(limitedValue);

        const detectedCountry = getCountryFromInternationalPhone(limitedValue);
        if (detectedCountry && detectedCountry !== countryCode) {
            onCountryCodeChange(detectedCountry);
        }
    };

    const handlePhoneChange = (nextValue: string) => {
        applyPhoneValue(nextValue);
    };

    const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
        event.preventDefault();

        const input = event.currentTarget;
        const currentValue = value;
        const start = input.selectionStart ?? currentValue.length;
        const end = input.selectionEnd ?? start;
        const pastedValue = normalizePastedPhone(
            event.clipboardData.getData("text"),
            countryCode,
        );
        const nextValue = `${currentValue.slice(0, start)}${pastedValue}${currentValue.slice(end)}`;

        applyPhoneValue(nextValue);
        const limitedValue = limitPhoneInputLength(nextValue, countryCode);
        window.requestAnimationFrame(() => {
            if (!inputRef.current || document.activeElement !== inputRef.current) return;
            const caret = Math.min(start + pastedValue.length, limitedValue.length);
            inputRef.current.setSelectionRange(caret, caret);
        });
    };

    return (
        <div className="flex w-full gap-2">
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        disabled={disabled}
                        aria-label={
                            selectedCountry
                                ? t("selectCountry", {
                                      country: selectedCountry.name,
                                      callingCode: selectedCountry.callingCode,
                                  })
                                : t("selectCountryFallback")
                        }
                        aria-invalid={invalid}
                        className={cn(
                            "inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors",
                            "hover:bg-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
                            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
                            invalid && "border-destructive ring-2 ring-destructive/20",
                            countryButtonClassName,
                        )}
                    >
                        {selectedCountry && (
                            <>
                                <CountryFlag countryCode={selectedCountry.countryCode} />
                                <span dir="ltr" className="tabular-nums">
                                    +{selectedCountry.callingCode}
                                </span>
                            </>
                        )}
                        <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    align="start"
                    className="w-72 max-w-[calc(100vw-2rem)] p-0"
                >
                    <Command>
                        <CommandInput
                            autoFocus
                            placeholder={t("searchCountry")}
                            aria-label={t("searchCountry")}
                        />
                        <CommandList>
                            <CommandEmpty>{t("noCountriesFound")}</CommandEmpty>
                            {countries.map((country) => (
                                <CommandItem
                                    key={country.countryCode}
                                    value={`${country.name} ${country.countryCode} +${country.callingCode}`}
                                    onSelect={() => {
                                        const limitedPhone = limitPhoneInputLength(
                                            value,
                                            country.countryCode,
                                        );
                                        if (limitedPhone !== value) onChange(limitedPhone);
                                        onCountryCodeChange(country.countryCode);
                                        setIsOpen(false);
                                    }}
                                    className="gap-3"
                                >
                                    <CountryFlag countryCode={country.countryCode} />
                                    <span className="min-w-0 flex-1 truncate">
                                        {country.name}
                                    </span>
                                    <span dir="ltr" className="text-muted-foreground tabular-nums">
                                        +{country.callingCode}
                                    </span>
                                    <Check
                                        aria-hidden="true"
                                        className={cn(
                                            "size-4",
                                            country.countryCode === selectedCountry.countryCode
                                                ? "opacity-100"
                                                : "opacity-0",
                                        )}
                                    />
                                </CommandItem>
                            ))}
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            <Input
                ref={inputRef}
                id={id}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                name={name}
                value={value}
                onChange={(event) => handlePhoneChange(event.currentTarget.value)}
                onPaste={handlePaste}
                onBlur={onBlur}
                placeholder={placeholder ?? t("phonePlaceholder")}
                disabled={disabled}
                aria-invalid={invalid}
                aria-describedby={invalid ? `${id}-error` : undefined}
                className={cn("h-10 min-w-0 flex-1 bg-background", inputClassName)}
            />
        </div>
    );
}
