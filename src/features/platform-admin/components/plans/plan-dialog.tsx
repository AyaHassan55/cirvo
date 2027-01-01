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
import { Textarea } from "@/components/ui/textarea";
import {
    useCreatePlatformPlan,
    useUpdatePlatformPlan,
} from "@/features/platform-admin/hooks/use-platform-plans";
import type {
    CreatePlatformPlanInput,
    PlatformPlan,
    UpdatePlatformPlanInput,
} from "@/features/platform-admin/types";

interface PlanDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    plan: PlatformPlan | null;
}

interface PlanFormState {
    key: string;
    price: string;
    seats: string;
    workspaces: string;
    rooms: string;
    storage: string;
    guestMinutes: string;
    features: string;
    active: boolean;
}

function emptyForm(): PlanFormState {
    return {
        key: "",
        price: "",
        seats: "",
        workspaces: "",
        rooms: "",
        storage: "",
        guestMinutes: "",
        features: "",
        active: true,
    };
}

function formFromPlan(plan: PlatformPlan): PlanFormState {
    const features =
        plan.features && plan.features.length > 0
            ? plan.features
            : (plan.content?.[0]?.features ?? []);
    return {
        key: plan.key,
        price: String(plan.price ?? ""),
        seats: plan.seats === null || plan.seats === undefined ? "" : String(plan.seats),
        workspaces:
            plan.workspaces === null || plan.workspaces === undefined
                ? ""
                : String(plan.workspaces),
        rooms: plan.rooms === null || plan.rooms === undefined ? "" : String(plan.rooms),
        storage:
            plan.storage_gb === null || plan.storage_gb === undefined
                ? ""
                : String(plan.storage_gb),
        guestMinutes:
            plan.guest_minutes === null || plan.guest_minutes === undefined
                ? ""
                : String(plan.guest_minutes),
        features: features.join("\n"),
        active: plan.active,
    };
}

function parseLimit(value: string): number | null | "invalid" {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0) return "invalid";
    return parsed;
}

function Field({
    label,
    hint,
    children,
}: {
    label: string;
    hint?: string;
    children: React.ReactNode;
}) {
    return (
        <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-13 font-medium text-gray-700">{label}</span>
            {children}
            {hint ? <span className="text-12 text-gray-400">{hint}</span> : null}
        </label>
    );
}

/** Dialog used to create a new plan or edit an existing one. */
export function PlanDialog({ open, onOpenChange, plan }: PlanDialogProps) {
    if (!open) return null;

    return (
        <PlanForm
            key={plan ? plan.id : "new"}
            plan={plan}
            onOpenChange={onOpenChange}
        />
    );
}

function PlanForm({
    plan,
    onOpenChange,
}: {
    plan: PlatformPlan | null;
    onOpenChange: (open: boolean) => void;
}) {
    const t = useTranslations("dashboardPlatformAdmin");
    const createPlan = useCreatePlatformPlan();
    const updatePlan = useUpdatePlatformPlan();

    const [form, setForm] = useState<PlanFormState>(() =>
        plan ? formFromPlan(plan) : emptyForm(),
    );
    const [validationError, setValidationError] = useState<string | null>(null);

    const isEditing = Boolean(plan);
    const isPending = createPlan.isPending || updatePlan.isPending;

    const updateField = <K extends keyof PlanFormState>(
        field: K,
        value: PlanFormState[K],
    ) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const handleOpenChange = (next: boolean) => {
        if (!next && isPending) return;
        if (!next) setValidationError(null);
        onOpenChange(next);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const price = Number(form.price);
        const seats = parseLimit(form.seats);
        const workspaces = parseLimit(form.workspaces);
        const rooms = parseLimit(form.rooms);
        const storage = parseLimit(form.storage);
        const guestMinutes = parseLimit(form.guestMinutes);

        if (!isEditing && !form.key.trim()) {
            setValidationError(t("common.fieldRequired"));
            return;
        }
        if (!form.price.trim() || !Number.isFinite(price) || price < 0) {
            setValidationError(t("common.fieldRequired"));
            return;
        }
        if (
            seats === "invalid" ||
            workspaces === "invalid" ||
            rooms === "invalid" ||
            storage === "invalid" ||
            guestMinutes === "invalid"
        ) {
            setValidationError(t("common.invalidNumber"));
            return;
        }
        setValidationError(null);

        const features = form.features
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);

        try {
            if (plan) {
                const input: UpdatePlatformPlanInput = {
                    price,
                    seats,
                    workspaces,
                    rooms,
                    storage_gb: storage,
                    guest_minutes: guestMinutes,
                    features,
                    active: form.active,
                };
                await updatePlan.mutateAsync({ planId: plan.id, input });
            } else {
                const input: CreatePlatformPlanInput = {
                    key: form.key.trim(),
                    price,
                    seats,
                    workspaces,
                    rooms,
                    storage_gb: storage,
                    guest_minutes: guestMinutes,
                    features,
                    active: form.active,
                };
                await createPlan.mutateAsync(input);
            }
            onOpenChange(false);
        } catch {
            // Error toast is shown by the mutation hook.
        }
    };

    return (
        <Dialog open onOpenChange={handleOpenChange}>
            <DialogContent size="md">
                <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
                    <DialogHeader>
                        <DialogTitle>
                            {isEditing
                                ? t("plans.editTitle")
                                : t("plans.createTitle")}
                        </DialogTitle>
                        <DialogDescription>
                            {isEditing
                                ? t("plans.editDescription", {
                                      key: plan?.key ?? "",
                                  })
                                : t("plans.createDescription")}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogBody className="flex flex-col gap-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                label={t("plans.form.key")}
                                hint={
                                    isEditing ? undefined : t("plans.form.keyHint")
                                }
                            >
                                <Input
                                    value={form.key}
                                    onChange={(event) =>
                                        updateField("key", event.target.value)
                                    }
                                    disabled={isEditing}
                                    autoFocus={!isEditing}
                                />
                            </Field>
                            <Field label={t("plans.form.price")}>
                                <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.price}
                                    onChange={(event) =>
                                        updateField("price", event.target.value)
                                    }
                                />
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                label={t("plans.form.seats")}
                                hint={t("plans.form.limitHint")}
                            >
                                <Input
                                    type="number"
                                    min="0"
                                    value={form.seats}
                                    onChange={(event) =>
                                        updateField("seats", event.target.value)
                                    }
                                />
                            </Field>
                            <Field
                                label={t("plans.form.workspaces")}
                                hint={t("plans.form.limitHint")}
                            >
                                <Input
                                    type="number"
                                    min="0"
                                    value={form.workspaces}
                                    onChange={(event) =>
                                        updateField("workspaces", event.target.value)
                                    }
                                />
                            </Field>
                            <Field
                                label={t("plans.form.rooms")}
                                hint={t("plans.form.limitHint")}
                            >
                                <Input
                                    type="number"
                                    min="0"
                                    value={form.rooms}
                                    onChange={(event) =>
                                        updateField("rooms", event.target.value)
                                    }
                                />
                            </Field>
                            <Field
                                label={t("plans.form.storage")}
                                hint={t("plans.form.limitHint")}
                            >
                                <Input
                                    type="number"
                                    min="0"
                                    value={form.storage}
                                    onChange={(event) =>
                                        updateField("storage", event.target.value)
                                    }
                                />
                            </Field>
                            <Field
                                label={t("plans.form.guestMinutes")}
                                hint={t("plans.form.limitHint")}
                            >
                                <Input
                                    type="number"
                                    min="0"
                                    value={form.guestMinutes}
                                    onChange={(event) =>
                                        updateField("guestMinutes", event.target.value)
                                    }
                                />
                            </Field>
                        </div>

                        <Field
                            label={t("plans.form.features")}
                            hint={t("plans.form.featuresHint")}
                        >
                            <Textarea
                                rows={3}
                                value={form.features}
                                onChange={(event) =>
                                    updateField("features", event.target.value)
                                }
                            />
                        </Field>

                        <label className="flex items-center gap-2 text-13 text-gray-700">
                            <input
                                type="checkbox"
                                checked={form.active}
                                onChange={(event) =>
                                    updateField("active", event.target.checked)
                                }
                                className="size-4 rounded border-gray-300 accent-[var(--primary-500,#7e68ff)]"
                            />
                            {t("plans.form.active")}
                        </label>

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
                            disabled={isPending}
                        >
                            {t("common.cancel")}
                        </Button>
                        <Button
                            type="submit"
                            variant="gradient"
                            className="text-white"
                            isLoading={isPending}
                            loadingText={
                                isEditing
                                    ? t("common.saving")
                                    : t("common.creating")
                            }
                        >
                            {isEditing ? t("common.save") : t("common.create")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
