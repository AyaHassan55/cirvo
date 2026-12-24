"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

import { useCreateWorkspace } from "../hooks/use-create-workspace";
import { useUpdateWorkspace } from "../hooks/use-update-workspace";
import {
    createWorkspacePayloadSchema,
    updateWorkspacePayloadSchema,
} from "../schemas/workspace.schema";
import type {
    UpdateWorkspaceInput,
    WorkspaceMap,
    WorkspaceResource,
} from "../types";
import {
    getWorkspaceErrorMessage,
    normalizeWorkspaceFieldErrors,
    WorkspaceRequestError,
} from "../utils/workspaces";

const FIELD_CLASS =
    "h-11 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950";

interface ObstacleRow {
    key: string;
    x: string;
    y: string;
    w: string;
    h: string;
}

interface FurnitureRow extends ObstacleRow {
    kind: string;
    rotated: boolean;
    solid: boolean;
}

let rowSequence = 0;
function nextRowKey(): string {
    rowSequence += 1;
    return `map-row-${rowSequence}`;
}

function toNumber(value: string): number {
    const trimmed = value.trim();
    if (!trimmed) {
        return Number.NaN;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
}

type ValidationMessageKey =
    | "nameRequired"
    | "nameTooLong"
    | "required"
    | "tooLong"
    | "invalidNumber"
    | "positiveNumber"
    | "boundsInvalid"
    | "atLeastOneChange"
    | "formInvalid";

function getIssueMessage(
    path: string,
    code: string,
    t: (key: ValidationMessageKey) => string,
): string {
    if (path === "name") {
        return code === "too_big"
            ? t("nameTooLong")
            : t("nameRequired");
    }
    if (path === "map.width" || path === "map.height") {
        return code === "too_small" || code === "too_big"
            ? t("positiveNumber")
            : t("invalidNumber");
    }
    if (path === "map.theme" || path.endsWith(".kind")) {
        return code === "too_big" ? t("tooLong") : t("required");
    }
    return t("invalidNumber");
}

interface FieldProps {
    label: string;
    htmlFor?: string;
    error?: string;
    className?: string;
    children: ReactNode;
}

function Field({ label, htmlFor, error, className, children }: FieldProps) {
    return (
        <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
            <label
                htmlFor={htmlFor}
                className="font-inter text-13 leading-5 font-medium text-gray-950"
            >
                {label}
            </label>
            {children}
            {error ? (
                <p
                    role="alert"
                    className="font-inter text-12 leading-4 text-destructive"
                >
                    {error}
                </p>
            ) : null}
        </div>
    );
}

interface WorkspaceDialogProps {
    organizationId: string;
    workspace?: WorkspaceResource | null;
    onClose: () => void;
    onCreated?: (workspace: WorkspaceResource) => void;
}

export function WorkspaceDialog({
    organizationId,
    workspace = null,
    onClose,
    onCreated,
}: WorkspaceDialogProps) {
    const t = useTranslations("dashboardAdminRooms");
    const tFeedback = useTranslations("dashboardAdminRooms.feedback");
    const tErrors = useTranslations("dashboardAdminRooms.validation");

    const isEdit = Boolean(workspace);

    const [name, setName] = useState(workspace?.name ?? "");
    const [width, setWidth] = useState(
        String(workspace?.map.width ?? 1200),
    );
    const [height, setHeight] = useState(
        String(workspace?.map.height ?? 800),
    );
    const [theme, setTheme] = useState(workspace?.map.theme ?? "default");
    const [spawnX, setSpawnX] = useState(
        String(workspace?.map.spawn.x ?? 100),
    );
    const [spawnY, setSpawnY] = useState(
        String(workspace?.map.spawn.y ?? 100),
    );
    const [obstacles, setObstacles] = useState<ObstacleRow[]>(() =>
        (workspace?.map.obstacles ?? []).map((obstacle) => ({
            key: nextRowKey(),
            x: String(obstacle.x),
            y: String(obstacle.y),
            w: String(obstacle.w),
            h: String(obstacle.h),
        })),
    );
    const [furniture, setFurniture] = useState<FurnitureRow[]>(() =>
        (workspace?.map.furniture ?? []).map((item) => ({
            key: nextRowKey(),
            kind: item.kind,
            x: String(item.x),
            y: String(item.y),
            w: String(item.w),
            h: String(item.h),
            rotated: item.rotated,
            solid: item.solid,
        })),
    );
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [formError, setFormError] = useState<string | null>(null);

    const createState = useCreateWorkspace(organizationId);
    const updateState = useUpdateWorkspace(
        organizationId,
        workspace?.id ?? "",
    );
    const isPending = isEdit ? updateState.isPending : createState.isPending;

    const addObstacle = () => {
        setObstacles((current) => [
            ...current,
            {
                key: nextRowKey(),
                x: "0",
                y: "0",
                w: "100",
                h: "100",
            },
        ]);
    };

    const removeObstacle = (key: string) => {
        setObstacles((current) => current.filter((row) => row.key !== key));
    };

    const updateObstacle = (
        key: string,
        field: "x" | "y" | "w" | "h",
        value: string,
    ) => {
        setObstacles((current) =>
            current.map((row) =>
                row.key === key ? { ...row, [field]: value } : row,
            ),
        );
    };

    const addFurniture = () => {
        setFurniture((current) => [
            ...current,
            {
                key: nextRowKey(),
                kind: "desk",
                x: "0",
                y: "0",
                w: "80",
                h: "60",
                rotated: false,
                solid: true,
            },
        ]);
    };

    const removeFurniture = (key: string) => {
        setFurniture((current) => current.filter((row) => row.key !== key));
    };

    const updateFurniture = (
        key: string,
        field: "kind" | "x" | "y" | "w" | "h",
        value: string,
    ) => {
        setFurniture((current) =>
            current.map((row) =>
                row.key === key ? { ...row, [field]: value } : row,
            ),
        );
    };

    const setFurnitureFlag = (
        key: string,
        field: "rotated" | "solid",
        value: boolean,
    ) => {
        setFurniture((current) =>
            current.map((row) =>
                row.key === key ? { ...row, [field]: value } : row,
            ),
        );
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFormError(null);
        setFieldErrors({});

        const map: WorkspaceMap = {
            width: toNumber(width),
            height: toNumber(height),
            spawn: {
                x: toNumber(spawnX),
                y: toNumber(spawnY),
            },
            obstacles: obstacles.map((row) => ({
                x: toNumber(row.x),
                y: toNumber(row.y),
                w: toNumber(row.w),
                h: toNumber(row.h),
            })),
            theme: theme.trim(),
            furniture: furniture.map((row) => ({
                kind: row.kind.trim(),
                x: toNumber(row.x),
                y: toNumber(row.y),
                w: toNumber(row.w),
                h: toNumber(row.h),
                rotated: row.rotated,
                solid: row.solid,
            })),
        };

        const schema = isEdit
            ? updateWorkspacePayloadSchema
            : createWorkspacePayloadSchema;
        const parsed = schema.safeParse({
            name: name.trim(),
            map,
        });

        if (!parsed.success) {
            const nextErrors: Record<string, string> = {};
            for (const issue of parsed.error.issues) {
                const fullPath = issue.path.map(String).join(".");
                let key = fullPath || "form";
                if (
                    fullPath.startsWith("map.obstacles") ||
                    fullPath === "map.obstacles"
                ) {
                    key = "map.obstacles";
                } else if (
                    fullPath.startsWith("map.furniture") ||
                    fullPath === "map.furniture"
                ) {
                    key = "map.furniture";
                }
                if (!nextErrors[key]) {
                    nextErrors[key] = getIssueMessage(
                        fullPath,
                        issue.code,
                        tErrors,
                    );
                }
            }
            setFieldErrors(nextErrors);
            setFormError(tErrors("formInvalid"));
            return;
        }

        try {
            if (workspace) {
                const updateInput: UpdateWorkspaceInput = {
                    map: parsed.data.map,
                };
                if (parsed.data.name !== undefined) {
                    updateInput.name = parsed.data.name;
                }
                await updateState.updateWorkspace(updateInput);
            } else {
                if (typeof parsed.data.name !== "string") {
                    setFormError(tErrors("nameRequired"));
                    return;
                }
                const created = await createState.createWorkspace({
                    name: parsed.data.name,
                    map: parsed.data.map,
                });
                onCreated?.(created);
            }
            onClose();
        } catch (error) {
            const nextErrors: Record<string, string> = {};
            if (error instanceof WorkspaceRequestError) {
                const normalized = normalizeWorkspaceFieldErrors(
                    error.errors,
                );
                for (const [key, messages] of Object.entries(normalized)) {
                    const message = messages.find(Boolean);
                    if (!message) continue;
                    if (key === "form") {
                        setFormError(message);
                        continue;
                    }
                    nextErrors[key] = message;
                }
            }
            setFieldErrors(nextErrors);
            setFormError((current) =>
                current ??
                (error instanceof WorkspaceRequestError &&
                error.code === "VALIDATION"
                    ? tErrors("formInvalid")
                    : getWorkspaceErrorMessage(
                          error,
                          tFeedback,
                          isEdit
                              ? "workspaceUpdateFailed"
                              : "workspaceCreateFailed",
                      )),
            );
        }
    };

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !isPending) {
                    onClose();
                }
            }}
        >
            <DialogContent size="lg">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit
                            ? t("workspaceDialog.editTitle")
                            : t("workspaceDialog.createTitle")}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? t("workspaceDialog.editDescription")
                            : t("workspaceDialog.createDescription")}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
                    <DialogBody className="flex flex-col gap-5">
                        {formError ? (
                            <div
                                role="alert"
                                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 font-inter text-13 leading-5 text-destructive"
                            >
                                {formError}
                            </div>
                        ) : null}

                        <Field
                            label={t("workspaceDialog.name")}
                            htmlFor="workspace-dialog-name"
                            error={fieldErrors.name}
                        >
                            <Input
                                id="workspace-dialog-name"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder={t("workspaceDialog.namePlaceholder")}
                                aria-invalid={Boolean(fieldErrors.name)}
                                disabled={isPending}
                                className={FIELD_CLASS}
                            />
                        </Field>

                        <section className="flex flex-col gap-3">
                            <div className="flex flex-col gap-1">
                                <h3 className="font-inter text-15 leading-6 font-semibold text-gray-950">
                                    {t("workspaceDialog.mapSection")}
                                </h3>
                                <p className="font-inter text-12 leading-5 text-gray-400">
                                    {t("workspaceDialog.mapHint")}
                                </p>
                            </div>

                            {fieldErrors.map ? (
                                <p
                                    role="alert"
                                    className="font-inter text-12 leading-4 text-destructive"
                                >
                                    {fieldErrors.map}
                                </p>
                            ) : null}

                            <div className="grid gap-3 sm:grid-cols-2">
                                <Field
                                    label={t("workspaces.map.width")}
                                    htmlFor="workspace-map-width"
                                    error={fieldErrors["map.width"]}
                                >
                                    <Input
                                        id="workspace-map-width"
                                        inputMode="decimal"
                                        value={width}
                                        onChange={(event) =>
                                            setWidth(event.target.value)
                                        }
                                        aria-invalid={Boolean(
                                            fieldErrors["map.width"],
                                        )}
                                        disabled={isPending}
                                        className={FIELD_CLASS}
                                    />
                                </Field>

                                <Field
                                    label={t("workspaces.map.height")}
                                    htmlFor="workspace-map-height"
                                    error={fieldErrors["map.height"]}
                                >
                                    <Input
                                        id="workspace-map-height"
                                        inputMode="decimal"
                                        value={height}
                                        onChange={(event) =>
                                            setHeight(event.target.value)
                                        }
                                        aria-invalid={Boolean(
                                            fieldErrors["map.height"],
                                        )}
                                        disabled={isPending}
                                        className={FIELD_CLASS}
                                    />
                                </Field>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                <Field
                                    label={t("workspaces.map.theme")}
                                    htmlFor="workspace-map-theme"
                                    error={fieldErrors["map.theme"]}
                                >
                                    <Input
                                        id="workspace-map-theme"
                                        value={theme}
                                        onChange={(event) =>
                                            setTheme(event.target.value)
                                        }
                                        aria-invalid={Boolean(
                                            fieldErrors["map.theme"],
                                        )}
                                        disabled={isPending}
                                        className={FIELD_CLASS}
                                    />
                                </Field>

                                <Field
                                    label={t("workspaces.map.spawnX")}
                                    htmlFor="workspace-map-spawn-x"
                                    error={fieldErrors["map.spawn.x"]}
                                >
                                    <Input
                                        id="workspace-map-spawn-x"
                                        inputMode="decimal"
                                        value={spawnX}
                                        onChange={(event) =>
                                            setSpawnX(event.target.value)
                                        }
                                        aria-invalid={Boolean(
                                            fieldErrors["map.spawn.x"],
                                        )}
                                        disabled={isPending}
                                        className={FIELD_CLASS}
                                    />
                                </Field>

                                <Field
                                    label={t("workspaces.map.spawnY")}
                                    htmlFor="workspace-map-spawn-y"
                                    error={fieldErrors["map.spawn.y"]}
                                >
                                    <Input
                                        id="workspace-map-spawn-y"
                                        inputMode="decimal"
                                        value={spawnY}
                                        onChange={(event) =>
                                            setSpawnY(event.target.value)
                                        }
                                        aria-invalid={Boolean(
                                            fieldErrors["map.spawn.y"],
                                        )}
                                        disabled={isPending}
                                        className={FIELD_CLASS}
                                    />
                                </Field>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="font-inter text-14 leading-5 font-semibold text-gray-950">
                                    {t("workspaces.map.obstacles", {
                                        count: obstacles.length,
                                    })}
                                </h4>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addObstacle}
                                    disabled={isPending}
                                >
                                    <Plus aria-hidden className="size-3.5" />
                                    {t("workspaces.map.addObstacle")}
                                </Button>
                            </div>
                            {fieldErrors["map.obstacles"] ? (
                                <p
                                    role="alert"
                                    className="font-inter text-12 leading-4 text-destructive"
                                >
                                    {fieldErrors["map.obstacles"]}
                                </p>
                            ) : null}
                            {obstacles.length === 0 ? (
                                <p className="font-inter text-12 leading-5 text-gray-400">
                                    {t("workspaces.map.emptyObstacles")}
                                </p>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    {obstacles.map((row, index) => (
                                        <div
                                            key={row.key}
                                            className="grid items-end gap-2 rounded-lg border border-dashboard-members-border p-2 sm:grid-cols-[repeat(4,minmax(0,1fr))_auto]"
                                        >
                                            {(
                                                ["x", "y", "w", "h"] as const
                                            ).map((dimension) => (
                                                <label
                                                    key={dimension}
                                                    className="flex min-w-0 flex-col gap-1 font-inter text-11 leading-4 text-gray-400"
                                                >
                                                    {t(`workspaces.map.${dimension}`)}
                                                    <Input
                                                        value={row[dimension]}
                                                        inputMode="decimal"
                                                        aria-label={`${t(`workspaces.map.${dimension}`)} ${index + 1}`}
                                                        onChange={(event) =>
                                                            updateObstacle(
                                                                row.key,
                                                                dimension,
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        disabled={isPending}
                                                        className={FIELD_CLASS}
                                                    />
                                                </label>
                                            ))}
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={t(
                                                    "workspaces.map.removeObstacle",
                                                )}
                                                onClick={() =>
                                                    removeObstacle(row.key)
                                                }
                                                disabled={isPending}
                                            >
                                                <Trash2
                                                    aria-hidden
                                                    className="size-4 text-destructive"
                                                />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="font-inter text-14 leading-5 font-semibold text-gray-950">
                                    {t("workspaces.map.furniture", {
                                        count: furniture.length,
                                    })}
                                </h4>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addFurniture}
                                    disabled={isPending}
                                >
                                    <Plus aria-hidden className="size-3.5" />
                                    {t("workspaces.map.addFurniture")}
                                </Button>
                            </div>
                            {fieldErrors["map.furniture"] ? (
                                <p
                                    role="alert"
                                    className="font-inter text-12 leading-4 text-destructive"
                                >
                                    {fieldErrors["map.furniture"]}
                                </p>
                            ) : null}
                            {furniture.length === 0 ? (
                                <p className="font-inter text-12 leading-5 text-gray-400">
                                    {t("workspaces.map.emptyFurniture")}
                                </p>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    {furniture.map((row, index) => (
                                        <div
                                            key={row.key}
                                            className="flex flex-col gap-2 rounded-lg border border-dashboard-members-border p-2"
                                        >
                                            <div className="grid items-end gap-2 sm:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))_auto]">
                                                <label className="flex min-w-0 flex-col gap-1 font-inter text-11 leading-4 text-gray-400">
                                                    {t("workspaces.map.kind")}
                                                    <Input
                                                        value={row.kind}
                                                        aria-label={`${t("workspaces.map.kind")} ${index + 1}`}
                                                        onChange={(event) =>
                                                            updateFurniture(
                                                                row.key,
                                                                "kind",
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        disabled={isPending}
                                                        className={FIELD_CLASS}
                                                    />
                                                </label>
                                                {(
                                                    [
                                                        "x",
                                                        "y",
                                                        "w",
                                                        "h",
                                                    ] as const
                                                ).map((dimension) => (
                                                    <label
                                                        key={dimension}
                                                        className="flex min-w-0 flex-col gap-1 font-inter text-11 leading-4 text-gray-400"
                                                    >
                                                        {t(`workspaces.map.${dimension}`)}
                                                        <Input
                                                            value={row[dimension]}
                                                            inputMode="decimal"
                                                            aria-label={`${t(`workspaces.map.${dimension}`)} ${index + 1}`}
                                                            onChange={(event) =>
                                                                updateFurniture(
                                                                    row.key,
                                                                    dimension,
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            disabled={isPending}
                                                            className={
                                                                FIELD_CLASS
                                                            }
                                                        />
                                                    </label>
                                                ))}
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={t(
                                                        "workspaces.map.removeFurniture",
                                                    )}
                                                    onClick={() =>
                                                        removeFurniture(row.key)
                                                    }
                                                    disabled={isPending}
                                                >
                                                    <Trash2
                                                        aria-hidden
                                                        className="size-4 text-destructive"
                                                    />
                                                </Button>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-4">
                                                <label className="inline-flex items-center gap-2 font-inter text-12 leading-4 text-gray-950">
                                                    <Switch
                                                        checked={row.rotated}
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setFurnitureFlag(
                                                                row.key,
                                                                "rotated",
                                                                checked,
                                                            )
                                                        }
                                                        disabled={isPending}
                                                        aria-label={t(
                                                            "workspaces.map.rotated",
                                                        )}
                                                    />
                                                    {t("workspaces.map.rotated")}
                                                </label>
                                                <label className="inline-flex items-center gap-2 font-inter text-12 leading-4 text-gray-950">
                                                    <Switch
                                                        checked={row.solid}
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setFurnitureFlag(
                                                                row.key,
                                                                "solid",
                                                                checked,
                                                            )
                                                        }
                                                        disabled={isPending}
                                                        aria-label={t(
                                                            "workspaces.map.solid",
                                                        )}
                                                    />
                                                    {t("workspaces.map.solid")}
                                                </label>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </DialogBody>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isPending}
                        >
                            {t("workspaceDialog.cancel")}
                        </Button>
                        <Button
                            type="submit"
                            variant="gradient"
                            className="text-white"
                            isLoading={isPending}
                            loadingText={t("workspaceDialog.saving")}
                        >
                            {isEdit
                                ? t("workspaceDialog.save")
                                : t("workspaceDialog.create")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
