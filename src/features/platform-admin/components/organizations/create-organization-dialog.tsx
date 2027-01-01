"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCreatePlatformOrganization } from "@/features/platform-admin/hooks/use-platform-organizations-mutations";

interface CreateOrganizationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const INITIAL_FORM = {
    name: "",
    slug: "",
    timezone: "Asia/Riyadh",
    adminName: "",
    adminEmail: "",
    adminPhone: "",
    adminPassword: "",
};

function Field({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-13 font-medium text-gray-700">{label}</span>
            {children}
        </label>
    );
}

/** Dialog that creates a new organization and its first admin. */
export function CreateOrganizationDialog({
    open,
    onOpenChange,
}: CreateOrganizationDialogProps) {
    const t = useTranslations("dashboardPlatformAdmin");
    const createOrganization = useCreatePlatformOrganization();
    const [form, setForm] = useState(INITIAL_FORM);
    const [validationError, setValidationError] = useState<string | null>(null);

    const updateField = (field: keyof typeof INITIAL_FORM, value: string) => {
        setForm((current) => {
            const next = { ...current, [field]: value };
            if (field === "name" && (!current.slug || current.slug === slugify(current.name))) {
                next.slug = slugify(value);
            }
            return next;
        });
    };

    const reset = () => {
        setForm(INITIAL_FORM);
        setValidationError(null);
    };

    const handleOpenChange = (next: boolean) => {
        if (!next && createOrganization.isPending) return;
        if (!next) reset();
        onOpenChange(next);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const requiredValues = [
            form.name,
            form.slug,
            form.timezone,
            form.adminName,
            form.adminEmail,
            form.adminPhone,
            form.adminPassword,
        ];
        if (requiredValues.some((value) => !value.trim())) {
            setValidationError(t("organizations.form.required"));
            return;
        }
        setValidationError(null);

        try {
            await createOrganization.mutateAsync({
                name: form.name.trim(),
                slug: form.slug.trim(),
                timezone: form.timezone.trim(),
                admin: {
                    name: form.adminName.trim(),
                    email: form.adminEmail.trim(),
                    phone: form.adminPhone.trim(),
                    password: form.adminPassword,
                },
            });
            reset();
            onOpenChange(false);
        } catch {
            // Error toast is shown by the mutation hook.
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent size="md">
                <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
                    <DialogHeader>
                        <DialogTitle>{t("organizations.createTitle")}</DialogTitle>
                        <DialogDescription>
                            {t("organizations.createDescription")}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogBody className="flex flex-col gap-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label={t("organizations.form.name")}>
                                <Input
                                    value={form.name}
                                    onChange={(event) =>
                                        updateField("name", event.target.value)
                                    }
                                    autoFocus
                                />
                            </Field>
                            <Field label={t("organizations.form.slug")}>
                                <Input
                                    value={form.slug}
                                    onChange={(event) =>
                                        updateField("slug", event.target.value)
                                    }
                                />
                            </Field>
                        </div>
                        <Field label={t("organizations.form.timezone")}>
                            <Input
                                value={form.timezone}
                                onChange={(event) =>
                                    updateField("timezone", event.target.value)
                                }
                            />
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label={t("organizations.form.adminName")}>
                                <Input
                                    value={form.adminName}
                                    onChange={(event) =>
                                        updateField("adminName", event.target.value)
                                    }
                                />
                            </Field>
                            <Field label={t("organizations.form.adminEmail")}>
                                <Input
                                    type="email"
                                    value={form.adminEmail}
                                    onChange={(event) =>
                                        updateField("adminEmail", event.target.value)
                                    }
                                />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label={t("organizations.form.adminPhone")}>
                                <Input
                                    value={form.adminPhone}
                                    onChange={(event) =>
                                        updateField("adminPhone", event.target.value)
                                    }
                                />
                            </Field>
                            <Field label={t("organizations.form.adminPassword")}>
                                <Input
                                    type="password"
                                    value={form.adminPassword}
                                    onChange={(event) =>
                                        updateField("adminPassword", event.target.value)
                                    }
                                    autoComplete="new-password"
                                />
                            </Field>
                        </div>

                        {validationError ? (
                            <p role="alert" className="text-13 text-destructive">
                                {validationError}
                            </p>
                        ) : null}
                    </DialogBody>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                            disabled={createOrganization.isPending}
                        >
                            {t("common.cancel")}
                        </Button>
                        <Button
                            type="submit"
                            variant="gradient"
                            className="text-white"
                            isLoading={createOrganization.isPending}
                            loadingText={t("common.creating")}
                        >
                            {t("common.create")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function slugify(value: string): string {
    return value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}
