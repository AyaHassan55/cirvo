
"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

import { Input } from "@/components/ui/input";

interface PasswordInputProps {
    id?: string;
    name?: string;
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
}

export function PasswordInput({
    id,
    name,
    value,
    onChange,
    onBlur,
    placeholder = "Enter your password",
    disabled,
    invalid,
}: PasswordInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <Input
            id={id}
            name={name}
            type={showPassword ? "text" : "password"}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={invalid}
            startIcon={<Lock className="size-4" />}
            endIcon={
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {showPassword ? (
                        <EyeOff className="size-4" />
                    ) : (
                        <Eye className="size-4" />
                    )}
                </button>
            }
        />
    );
}
