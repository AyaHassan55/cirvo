"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COUNTRY_CODES = [
    { code: "+20", flag: "🇪🇬" },
    { code: "+966", flag: "🇸🇦" },
    { code: "+971", flag: "🇦🇪" },
    { code: "+1", flag: "🇺🇸" },
] as const;

const TEAM_SIZES = ["small", "medium", "large", "enterprise"] as const;

type TeamSize = (typeof TEAM_SIZES)[number];

interface ContactValues {
    name: string;
    organization: string;
    phoneCode: string;
    phone: string;
    email: string;
    teamSize: TeamSize;
    message: string;
}

type ContactField = "name" | "email" | "message";
type ContactErrors = Partial<Record<ContactField, string>>;

const INITIAL_VALUES: ContactValues = {
    name: "",
    organization: "",
    phoneCode: COUNTRY_CODES[0].code,
    phone: "",
    email: "",
    teamSize: TEAM_SIZES[0],
    message: "",
};

const INPUT_CLASS =
    "h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm text-gray-950 outline-none transition-colors placeholder:text-gray-400 focus-visible:border-primary-500 focus-visible:ring-2 focus-visible:ring-primary-500/20 dark:border-[#263147]";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: ContactValues): ContactErrors {
    const errors: ContactErrors = {};

    if (!values.name.trim()) errors.name = "nameRequired";

    if (!values.email.trim()) {
        errors.email = "emailRequired";
    } else if (!EMAIL_PATTERN.test(values.email.trim())) {
        errors.email = "emailInvalid";
    }

    if (!values.message.trim()) errors.message = "messageRequired";

    return errors;
}

interface FieldProps {
    id: string;
    label: string;
    error?: string;
    className?: string;
    children: ReactNode;
}

function Field({ id, label, error, className, children }: FieldProps) {
    return (
        <div className={cn("flex flex-col gap-1.5", className)}>
            <label
                htmlFor={id}
                className="text-sm font-medium leading-5 text-gray-950"
            >
                {label}
            </label>
            {children}
            {error && (
                <p className="text-xs leading-4 text-error-500">{error}</p>
            )}
        </div>
    );
}

export function ContactForm() {
    const t = useTranslations("contact.form");

    const [values, setValues] = useState<ContactValues>(INITIAL_VALUES);
    const [errors, setErrors] = useState<ContactErrors>({});
    const [submitted, setSubmitted] = useState<ContactValues | null>(null);

    const update = <K extends keyof ContactValues>(
        key: K,
        value: ContactValues[K],
    ) => {
        setValues((current) => ({ ...current, [key]: value }));
        setSubmitted(null);

        if (key === "name" || key === "email" || key === "message") {
            setErrors((current) => ({ ...current, [key]: undefined }));
        }
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const nextErrors = validate(values);
        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            setSubmitted(null);
            return;
        }

        setSubmitted(values);
    };

    const mailto = submitted
        ? `mailto:hello@cirvo.app?subject=${encodeURIComponent(
              t("notice.mailSubject"),
          )}&body=${encodeURIComponent(
              `Name: ${submitted.name}\nEmail: ${submitted.email}\nTeam size: ${t(
                  `teamSizeOptions.${submitted.teamSize}`,
              )}\n\n${submitted.message}`,
          )}`
        : undefined;

    return (
        <section className="rounded-[14px] border border-[#E5E8F1] bg-card p-5 sm:p-6 dark:border-[#263147]">
            <h2 className="text-[22px] font-bold leading-7 text-gray-950">
                {t("title")}
            </h2>

            <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-5 flex flex-col gap-4"
            >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field
                        id="contact-name"
                        label={t("name")}
                        error={
                            errors.name
                                ? t(`errors.${errors.name}`)
                                : undefined
                        }
                    >
                        <input
                            id="contact-name"
                            name="name"
                            dir="auto"
                            autoComplete="name"
                            value={values.name}
                            onChange={(event) =>
                                update("name", event.target.value)
                            }
                            className={INPUT_CLASS}
                        />
                    </Field>

                    <Field
                        id="contact-organization"
                        label={t("organization")}
                    >
                        <input
                            id="contact-organization"
                            name="organization"
                            dir="auto"
                            autoComplete="organization"
                            value={values.organization}
                            onChange={(event) =>
                                update("organization", event.target.value)
                            }
                            className={INPUT_CLASS}
                        />
                    </Field>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field id="contact-phone" label={t("phone")}>
                        <div className="flex gap-2">
                            <select
                                aria-label={t("phoneCode")}
                                dir="ltr"
                                value={values.phoneCode}
                                onChange={(event) =>
                                    update("phoneCode", event.target.value)
                                }
                                className={cn(
                                    INPUT_CLASS,
                                    "w-26 shrink-0 px-2",
                                )}
                            >
                                {COUNTRY_CODES.map(({ code, flag }) => (
                                    <option key={code} value={code}>
                                        {flag} {code}
                                    </option>
                                ))}
                            </select>

                            <input
                                id="contact-phone"
                                name="phone"
                                type="tel"
                                dir="ltr"
                                autoComplete="tel"
                                value={values.phone}
                                onChange={(event) =>
                                    update("phone", event.target.value)
                                }
                                className={INPUT_CLASS}
                            />
                        </div>
                    </Field>

                    <Field
                        id="contact-email"
                        label={t("email")}
                        error={
                            errors.email
                                ? t(`errors.${errors.email}`)
                                : undefined
                        }
                    >
                        <input
                            id="contact-email"
                            name="email"
                            type="email"
                            dir="ltr"
                            autoComplete="email"
                            value={values.email}
                            onChange={(event) =>
                                update("email", event.target.value)
                            }
                            className={INPUT_CLASS}
                        />
                    </Field>
                </div>

                <Field id="contact-team-size" label={t("teamSize")}>
                    <select
                        id="contact-team-size"
                        name="teamSize"
                        value={values.teamSize}
                        onChange={(event) =>
                            update("teamSize", event.target.value as TeamSize)
                        }
                        className={INPUT_CLASS}
                    >
                        {TEAM_SIZES.map((size) => (
                            <option key={size} value={size}>
                                {t(`teamSizeOptions.${size}`)}
                            </option>
                        ))}
                    </select>
                </Field>

                <Field
                    id="contact-message"
                    label={t("message")}
                    error={
                        errors.message
                            ? t(`errors.${errors.message}`)
                            : undefined
                    }
                >
                    <textarea
                        id="contact-message"
                        name="message"
                        dir="auto"
                        rows={6}
                        value={values.message}
                        onChange={(event) =>
                            update("message", event.target.value)
                        }
                        className={cn(INPUT_CLASS, "h-auto min-h-32 py-3")}
                    />
                </Field>

                <Button
                    type="submit"
                    variant="gradient"
                    className="h-12 w-full rounded-lg font-inter text-base font-semibold text-white"
                >
                    {t("submit")}
                </Button>
            </form>

            {submitted && mailto && (
                <div
                    role="status"
                    className="mt-4 rounded-lg border border-[#B7E4D0] bg-[#EFF5F3] p-4 text-sm text-[#0F7B54] dark:border-[#173A2E] dark:bg-[#10231D] dark:text-[#34D399]"
                >
                    <p className="font-semibold">{t("notice.title")}</p>
                    <p className="mt-1 leading-6">{t("notice.description")}</p>
                    <a
                        href={mailto}
                        className="mt-2 inline-block font-semibold underline underline-offset-4"
                    >
                        {t("notice.action")}
                    </a>
                </div>
            )}
        </section>
    );
}
