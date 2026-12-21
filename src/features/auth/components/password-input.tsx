
"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useTranslations } from "next-intl";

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
    className?: string;
    hideStartIcon?: boolean;
    hideEndIcon?: boolean;
}

export function PasswordInput({
    id,
    name,
    value,
    onChange,
    onBlur,
    placeholder,
    disabled,
    invalid,
    className,
    hideStartIcon = false,
    hideEndIcon = false,
}: PasswordInputProps) {
    const t = useTranslations("auth.passwordInput");
    const [showPassword, setShowPassword] = useState(false);

    return (
        <Input
            id={id}
            name={name}
            type={showPassword ? "text" : "password"}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={onBlur}
            placeholder={placeholder ?? t("placeholder")}
            disabled={disabled}
            aria-invalid={invalid}
            className={className}
            startIcon={hideStartIcon ? undefined : <Lock className="size-4" />}
            endIcon={
                hideEndIcon ? undefined : (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => setShowPassword((current) => !current)}
                        aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                        className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {showPassword ? (
                            <EyeOff className="size-4" />
                        ) : (
                            <Eye className="size-4" />
                        )}
                    </button>
                )
            }
        />
    );
}
