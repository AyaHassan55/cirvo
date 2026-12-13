
"use client";

import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";

const countries = [
    { code: "+20", flag: "🇪🇬", name: "Egypt" },
    { code: "+966", flag: "🇸🇦", name: "Saudi Arabia" },
    { code: "+971", flag: "🇦🇪", name: "UAE" },
];

interface PhoneInputProps {
    value: string;
    onChange: (value: string) => void;
    countryCode: string;
    onCountryCodeChange: (value: string) => void;
    onBlur?: () => void;
    name?: string;
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
}

export function PhoneInput({
    value,
    onChange,
    countryCode,
    onCountryCodeChange,
    onBlur,
    name,
    placeholder = "XXX XXX XXXX",
    disabled,
    invalid,
}: PhoneInputProps) {
    return (
        <div className="flex w-full gap-2">
            <div className="relative shrink-0">
                <select
                    value={countryCode}
                    onChange={(event) => onCountryCodeChange(event.target.value)}
                    disabled={disabled}
                    aria-label="Country code"
                    className="h-10 min-w-16.25 cursor-pointer appearance-none rounded-lg border border-input bg-white py-2 ps-3 pe-7 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50"
                >
                    {countries.map((country) => (
                        <option key={country.code} value={country.code}>
                            {country.flag} {country.code}
                        </option>
                    ))}
                </select>

                <ChevronDown className="pointer-events-none absolute inset-e-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>

            <Input
                id="phone"
                type="tel"
                name={name}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onBlur={onBlur}
                placeholder={placeholder}
                disabled={disabled}
                aria-invalid={invalid}
                className="h-10 flex-1 w-full bg-white"
            />
        </div>
    );
}
