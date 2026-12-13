
"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { Input } from "@/components/ui/input";

interface PhoneInputProps {
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    name?: string;
    placeholder?: string;
    disabled?: boolean;
}

const countries = [
    {
        code: "+20",
        flag: "🇪🇬",
        name: "Egypt",
    },
    {
        code: "+966",
        flag: "🇸🇦",
        name: "Saudi Arabia",
    },
    {
        code: "+971",
        flag: "🇦🇪",
        name: "UAE",
    },
];

export function PhoneInput({
    value,
    onChange,
    onBlur,
    name,
    placeholder = "XXX XXX XXXX",
    disabled,
}: PhoneInputProps) {
    const [selectedCountry, setSelectedCountry] = useState(countries[0]);

    return (
        <div className="flex w-full gap-2">
            {/* Country Selector */}
            <div className="relative shrink-0">
                <select
                    value={selectedCountry.code}
                    onChange={(event) => {
                        const country = countries.find(
                            (item) => item.code === event.target.value
                        );

                        if (country) setSelectedCountry(country);
                    }}
                    disabled={disabled}
                    aria-label="Country code"
                    className="h-10 w-full min-w-[90px] cursor-pointer appearance-none rounded-lg border border-input bg-background py-2 ps-3 pe-8 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50"
                >
                    {countries.map((country) => (
                        <option key={country.code} value={country.code}>
                            {country.flag} {country.code}
                        </option>
                    ))}
                </select>

                <ChevronDown className="pointer-events-none absolute end-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>

            {/* Phone Number */}
            <Input
                type="tel"
                name={name}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onBlur={onBlur}
                placeholder={placeholder}
                disabled={disabled}
                className="h-10 flex-1"
            />
        </div>
    );
}
