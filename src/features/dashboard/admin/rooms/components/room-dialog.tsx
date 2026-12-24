"use client";

import { useState, type FormEvent, type ReactNode } from "react";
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
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";
import { AppSelect } from "@/features/dashboard/shared/components/app-select";
import { cn } from "@/lib/utils";

import { useCreateRoom } from "../hooks/use-create-room";
import { useOrganizationMembers } from "../hooks/use-organization-members";
import { useUpdateRoom } from "../hooks/use-update-room";
import { createRoomPayloadSchema } from "../schemas/workspace.schema";
import type {
    CreateRoomInput,
    RoomBounds,
    RoomPrivacy,
    RoomResource,
    UpdateRoomInput,
    WorkspaceMap,
} from "../types";
import {
    clampNumber,
    getDefaultRoomBounds,
    getRoomBoundsIssues,
    getWorkspaceErrorMessage,
    normalizeRoomFieldErrors,
    WorkspaceRequestError,
    type RoomBoundsIssue,
} from "../utils/workspaces";
import { WorkspaceMapPreview } from "./workspace-map-preview";

const FIELD_CLASS =
    "h-11 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950";

function toNumber(value: string): number {
    const trimmed = value.trim();
    if (!trimmed) {
        return Number.NaN;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function formatAmount(value: number): string {
    if (!Number.isFinite(value)) {
        return "0";
    }
    return Number.isInteger(value)
        ? String(value)
        : String(Number(value.toFixed(2)));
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
    | "formInvalid"
    | "xOutOfRange"
    | "yOutOfRange"
    | "widthExceedsMap"
    | "heightExceedsMap"
    | "boundsOutOfMap";

function isRoomPrivacy(value: string): value is RoomPrivacy {
    return (
        value === "public" ||
        value === "private" ||
        value === "members_only"
    );
}

function getIssueMessage(
    path: string,
    code: string,
    t: (key: ValidationMessageKey) => string,
): string {
    if (path === "name") {
        return code === "too_big" ? t("nameTooLong") : t("nameRequired");
    }
    if (path === "bounds") {
        return t("boundsInvalid");
    }
    if (path === "bounds.w" || path === "bounds.h") {
        return code === "too_small" || code === "too_big"
            ? t("positiveNumber")
            : t("boundsInvalid");
    }
    if (path === "bounds.x" || path === "bounds.y") {
        return t("invalidNumber");
    }
    if (path === "privacy") {
        return t("formInvalid");
    }
    return t("formInvalid");
}

interface FieldProps {
    label: string;
    htmlFor?: string;
    error?: string;
    hint?: string;
    className?: string;
    children: ReactNode;
}

function Field({
    label,
    htmlFor,
    error,
    hint,
    className,
    children,
}: FieldProps) {
    return (
        <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <label
                    htmlFor={htmlFor}
                    className="font-inter text-13 leading-5 font-medium text-gray-950"
                >
                    {label}
                </label>
                {hint ? (
                    <span className="font-inter text-11 leading-4 text-gray-400">
                        {hint}
                    </span>
                ) : null}
            </div>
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

interface BoundsFieldProps {
    id: string;
    label: string;
    hint: string;
    error?: string;
    value: string;
    rangeMin: number;
    rangeMax: number;
    disabled: boolean;
    onChange: (value: string) => void;
}

function BoundsField({
    id,
    label,
    hint,
    error,
    value,
    rangeMin,
    rangeMax,
    disabled,
    onChange,
}: BoundsFieldProps) {
    const safeRangeMax = Math.max(rangeMin, rangeMax);
    const numeric = toNumber(value);
    const rangeValue = clampNumber(
        Number.isFinite(numeric) ? numeric : rangeMin,
        rangeMin,
        safeRangeMax,
    );

    return (
        <Field label={label} htmlFor={id} error={error} hint={hint}>
            <div className="flex min-w-0 items-center gap-3">
                <Input
                    id={id}
                    inputMode="decimal"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    disabled={disabled}
                    aria-invalid={Boolean(error)}
                    className={cn(FIELD_CLASS, "w-24 shrink-0")}
                />
                <input
                    type="range"
                    min={rangeMin}
                    max={safeRangeMax}
                    step="any"
                    value={rangeValue}
                    aria-label={`${label} (${hint})`}
                    disabled={disabled}
                    onChange={(event) => onChange(event.target.value)}
                    className="h-2 min-w-0 flex-1 cursor-pointer accent-[#2F8BFF] disabled:cursor-not-allowed disabled:opacity-60"
                />
            </div>
        </Field>
    );
}

interface PermissionRowProps {
    label: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled: boolean;
}

function PermissionRow({
    label,
    checked,
    onCheckedChange,
    disabled,
}: PermissionRowProps) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-dashboard-members-border px-3 py-2.5">
            <span className="font-inter text-14 leading-5 text-gray-950">
                {label}
            </span>
            <Switch
                checked={checked}
                onCheckedChange={onCheckedChange}
                disabled={disabled}
                aria-label={label}
            />
        </div>
    );
}

interface RoomDialogProps {
    organizationId: string;
    workspaceId: string;
    map: WorkspaceMap;
    room?: RoomResource;
    readOnly?: boolean;
    onClose: () => void;
}

export function RoomDialog({
    organizationId,
    workspaceId,
    map,
    room,
    readOnly = false,
    onClose,
}: RoomDialogProps) {
    const t = useTranslations("dashboardAdminRooms");
    const tFeedback = useTranslations("dashboardAdminRooms.feedback");
    const tErrors = useTranslations("dashboardAdminRooms.validation");

    const isEdit = Boolean(room);

    const [initialBounds] = useState<RoomBounds>(
        () => room?.bounds ?? getDefaultRoomBounds(map),
    );
    const [name, setName] = useState(room?.name ?? "");
    const [privacy, setPrivacy] = useState<RoomPrivacy>(
        room?.privacy ?? "public",
    );
    const [boundsX, setBoundsX] = useState(String(initialBounds.x));
    const [boundsY, setBoundsY] = useState(String(initialBounds.y));
    const [boundsW, setBoundsW] = useState(String(initialBounds.w));
    const [boundsH, setBoundsH] = useState(String(initialBounds.h));
    const [guestsAllowed, setGuestsAllowed] = useState(
        room?.guestsAllowed ?? false,
    );
    const [microphoneAllowed, setMicrophoneAllowed] = useState(
        room?.microphoneAllowed ?? true,
    );
    const [cameraAllowed, setCameraAllowed] = useState(
        room?.cameraAllowed ?? true,
    );
    const [screenShareAllowed, setScreenShareAllowed] = useState(
        room?.screenShareAllowed ?? true,
    );
    const [recordingAllowed, setRecordingAllowed] = useState(
        room?.recordingAllowed ?? false,
    );
    const [memberIds, setMemberIds] = useState<string[]>(
        () => room?.members.map((member) => member.id) ?? [],
    );
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [formError, setFormError] = useState<string | null>(null);

    const membersQuery = useOrganizationMembers(
        readOnly ? "" : organizationId,
    );
    const createState = useCreateRoom(organizationId, workspaceId);
    const updateState = useUpdateRoom(
        organizationId,
        workspaceId,
        room?.id ?? "",
    );
    const isPending = isEdit ? updateState.isPending : createState.isPending;

    const draftBounds: RoomBounds = {
        x: toNumber(boundsX),
        y: toNumber(boundsY),
        w: toNumber(boundsW),
        h: toNumber(boundsH),
    };
    const draftNumbersValid = [
        draftBounds.x,
        draftBounds.y,
        draftBounds.w,
        draftBounds.h,
    ].every((value) => Number.isFinite(value));
    const previewHasRoom =
        draftNumbersValid && draftBounds.w > 0 && draftBounds.h > 0;
    const liveBoundsIssues = getRoomBoundsIssues(draftBounds, map);

    const safeX = Number.isFinite(draftBounds.x)
        ? Math.max(0, draftBounds.x)
        : 0;
    const safeY = Number.isFinite(draftBounds.y)
        ? Math.max(0, draftBounds.y)
        : 0;
    const safeW =
        Number.isFinite(draftBounds.w) && draftBounds.w > 0
            ? Math.min(draftBounds.w, map.width)
            : 0;
    const safeH =
        Number.isFinite(draftBounds.h) && draftBounds.h > 0
            ? Math.min(draftBounds.h, map.height)
            : 0;

    const maxX = Math.max(0, map.width - safeW);
    const maxY = Math.max(0, map.height - safeH);
    const maxWidth = Math.max(1, map.width - Math.min(safeX, map.width));
    const maxHeight = Math.max(1, map.height - Math.min(safeY, map.height));

    const clearBoundsErrors = () => {
        setFieldErrors((current) => {
            if (
                !(
                    "bounds" in current ||
                    "bounds.x" in current ||
                    "bounds.y" in current ||
                    "bounds.w" in current ||
                    "bounds.h" in current
                )
            ) {
                return current;
            }
            const next = { ...current };
            delete next.bounds;
            delete next["bounds.x"];
            delete next["bounds.y"];
            delete next["bounds.w"];
            delete next["bounds.h"];
            return next;
        });
    };

    const handleFitToMap = () => {
        const rawW = draftBounds.w;
        const rawH = draftBounds.h;
        const nextW =
            Number.isFinite(rawW) && rawW > 0
                ? Math.min(rawW, map.width)
                : getDefaultRoomBounds(map).w;
        const nextH =
            Number.isFinite(rawH) && rawH > 0
                ? Math.min(rawH, map.height)
                : getDefaultRoomBounds(map).h;
        const nextX = clampNumber(
            Number.isFinite(draftBounds.x) ? draftBounds.x : 0,
            0,
            Math.max(0, map.width - nextW),
        );
        const nextY = clampNumber(
            Number.isFinite(draftBounds.y) ? draftBounds.y : 0,
            0,
            Math.max(0, map.height - nextH),
        );

        setBoundsW(formatAmount(nextW));
        setBoundsH(formatAmount(nextH));
        setBoundsX(formatAmount(nextX));
        setBoundsY(formatAmount(nextY));
        clearBoundsErrors();
    };

    const describeBoundsIssue = (issue: RoomBoundsIssue): string => {
        const max = formatAmount(issue.max);
        switch (issue.field) {
            case "x":
                return tErrors("xOutOfRange", { max });
            case "y":
                return tErrors("yOutOfRange", { max });
            case "w":
                return tErrors("widthExceedsMap", { max });
            case "h":
                return tErrors("heightExceedsMap", { max });
        }
    };

    const toggleMember = (memberId: string) => {
        setMemberIds((current) =>
            current.includes(memberId)
                ? current.filter((id) => id !== memberId)
                : [...current, memberId],
        );
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (readOnly) {
            return;
        }
        setFormError(null);
        setFieldErrors({});

        const parsed = createRoomPayloadSchema.safeParse({
            name: name.trim(),
            privacy,
            bounds: {
                x: draftBounds.x,
                y: draftBounds.y,
                w: draftBounds.w,
                h: draftBounds.h,
            },
            guestsAllowed,
            microphoneAllowed,
            cameraAllowed,
            screenShareAllowed,
            recordingAllowed,
            memberIds,
        });

        if (!parsed.success) {
            const nextErrors: Record<string, string> = {};
            for (const issue of parsed.error.issues) {
                const fullPath = issue.path.map(String).join(".");
                let key = fullPath || "form";
                if (fullPath.startsWith("memberIds")) {
                    key = "memberIds";
                }
                if (fullPath.startsWith("bounds")) {
                    key = fullPath || "bounds";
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

        const boundsIssues = getRoomBoundsIssues(parsed.data.bounds, map);
        if (boundsIssues.length > 0) {
            const nextErrors: Record<string, string> = {};
            for (const issue of boundsIssues) {
                const key = `bounds.${issue.field}`;
                if (!nextErrors[key]) {
                    nextErrors[key] = describeBoundsIssue(issue);
                }
            }
            setFieldErrors(nextErrors);
            setFormError(
                tErrors("boundsOutOfMap", {
                    width: formatAmount(map.width),
                    height: formatAmount(map.height),
                }),
            );
            return;
        }

        const nextMemberIds = parsed.data.memberIds ?? memberIds;

        try {
            if (room) {
                const changes: UpdateRoomInput = {};
                if (parsed.data.name !== room.name) {
                    changes.name = parsed.data.name;
                }
                if (parsed.data.privacy !== room.privacy) {
                    changes.privacy = parsed.data.privacy;
                }
                if (
                    parsed.data.bounds.x !== room.bounds.x ||
                    parsed.data.bounds.y !== room.bounds.y ||
                    parsed.data.bounds.w !== room.bounds.w ||
                    parsed.data.bounds.h !== room.bounds.h
                ) {
                    changes.bounds = parsed.data.bounds;
                }
                if (parsed.data.guestsAllowed !== room.guestsAllowed) {
                    changes.guestsAllowed = parsed.data.guestsAllowed;
                }
                if (parsed.data.microphoneAllowed !== room.microphoneAllowed) {
                    changes.microphoneAllowed =
                        parsed.data.microphoneAllowed;
                }
                if (parsed.data.cameraAllowed !== room.cameraAllowed) {
                    changes.cameraAllowed = parsed.data.cameraAllowed;
                }
                if (
                    parsed.data.screenShareAllowed !==
                    room.screenShareAllowed
                ) {
                    changes.screenShareAllowed =
                        parsed.data.screenShareAllowed;
                }
                if (parsed.data.recordingAllowed !== room.recordingAllowed) {
                    changes.recordingAllowed = parsed.data.recordingAllowed;
                }

                const originalMemberIds = room.members
                    .map((member) => member.id)
                    .sort()
                    .join("|");
                const updatedMemberIds = [...nextMemberIds].sort().join("|");
                if (originalMemberIds !== updatedMemberIds) {
                    changes.memberIds = nextMemberIds;
                }

                if (Object.keys(changes).length === 0) {
                    setFormError(tErrors("atLeastOneChange"));
                    return;
                }

                await updateState.updateRoom(changes);
            } else {
                const input: CreateRoomInput = {
                    name: parsed.data.name,
                    privacy: parsed.data.privacy,
                    bounds: parsed.data.bounds,
                    guestsAllowed: parsed.data.guestsAllowed,
                    microphoneAllowed: parsed.data.microphoneAllowed,
                    cameraAllowed: parsed.data.cameraAllowed,
                    screenShareAllowed: parsed.data.screenShareAllowed,
                    recordingAllowed: parsed.data.recordingAllowed,
                    ...(nextMemberIds.length > 0
                        ? { memberIds: nextMemberIds }
                        : {}),
                };
                await createState.createRoom(input);
            }
            onClose();
        } catch (error) {
            let nextFormError: string | null = null;
            const nextErrors: Record<string, string> = {};
            if (error instanceof WorkspaceRequestError) {
                const normalized = normalizeRoomFieldErrors(error.errors);
                for (const [key, messages] of Object.entries(normalized)) {
                    const message = messages.find(Boolean);
                    if (!message) continue;
                    if (key === "form") {
                        nextFormError = message;
                        continue;
                    }
                    nextErrors[key] = message;
                }
            }
            setFieldErrors(nextErrors);
            setFormError(
                nextFormError ??
                    (error instanceof WorkspaceRequestError &&
                    error.code === "VALIDATION"
                        ? tErrors("formInvalid")
                        : getWorkspaceErrorMessage(
                              error,
                              tFeedback,
                              isEdit
                                  ? "roomUpdateFailed"
                                  : "roomCreateFailed",
                          )),
            );
        }
    };

    const privacyOptions = [
        { value: "public", label: t("roomDialog.privacyOptions.public") },
        { value: "private", label: t("roomDialog.privacyOptions.private") },
        {
            value: "members_only",
            label: t("roomDialog.privacyOptions.members_only"),
        },
    ];

    const members = membersQuery.data ?? [];
    const disabled = isPending || readOnly;
    const previewName = name.trim() || t("roomDialog.unnamedRoom");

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
                        {readOnly
                            ? t("rooms.accessRulesTitle")
                            : isEdit
                              ? t("roomDialog.editTitle")
                              : t("roomDialog.createTitle")}
                    </DialogTitle>
                    <DialogDescription>
                        {readOnly
                            ? t("rooms.accessRulesDescription")
                            : isEdit
                              ? t("roomDialog.editDescription")
                              : t("roomDialog.createDescription")}
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <DialogBody className="flex flex-col gap-5">
                        {readOnly ? (
                            <div className="rounded-lg border border-dashboard-members-border bg-muted/40 px-3 py-2 font-inter text-13 leading-5 text-gray-400">
                                {t("rooms.readOnlyNotice")}
                            </div>
                        ) : null}

                        {formError ? (
                            <div
                                role="alert"
                                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 font-inter text-13 leading-5 text-destructive"
                            >
                                {formError}
                            </div>
                        ) : null}

                        <Field
                            label={t("roomDialog.name")}
                            htmlFor="room-dialog-name"
                            error={fieldErrors.name}
                        >
                            <Input
                                id="room-dialog-name"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder={t("roomDialog.namePlaceholder")}
                                aria-invalid={Boolean(fieldErrors.name)}
                                disabled={disabled}
                                className={FIELD_CLASS}
                            />
                        </Field>

                        <Field
                            label={t("roomDialog.privacy")}
                            htmlFor="room-dialog-privacy"
                            error={fieldErrors.privacy}
                        >
                            <AppSelect
                                id="room-dialog-privacy"
                                options={privacyOptions}
                                value={privacy}
                                onValueChange={(value) => {
                                    if (isRoomPrivacy(value)) {
                                        setPrivacy(value);
                                    }
                                }}
                                ariaLabel={t("roomDialog.privacy")}
                                disabled={disabled}
                                invalid={Boolean(fieldErrors.privacy)}
                            />
                        </Field>

                        <section className="flex flex-col gap-3">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <h3 className="font-inter text-15 leading-6 font-semibold text-gray-950">
                                        {t("roomDialog.bounds")}
                                    </h3>
                                    <p className="font-inter text-12 leading-5 text-gray-400">
                                        {t("roomDialog.boundsHint")}
                                    </p>
                                </div>
                                {!readOnly ? (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleFitToMap}
                                        disabled={isPending}
                                    >
                                        {t("roomDialog.fitToMap")}
                                    </Button>
                                ) : null}
                            </div>

                            <div className="rounded-lg border border-info-50 bg-info-50/40 px-3 py-2 font-inter text-12 leading-5 text-gray-600 dark:bg-muted/40">
                                {t("roomDialog.mapBoundsHint", {
                                    width: formatAmount(map.width),
                                    height: formatAmount(map.height),
                                })}
                            </div>

                            {previewHasRoom ? (
                                <div className="flex flex-col gap-1.5">
                                    <span className="font-inter text-12 leading-5 text-gray-400">
                                        {t("roomDialog.placementPreview")}
                                    </span>
                                    <WorkspaceMapPreview
                                        map={map}
                                        rooms={[
                                            {
                                                id: room?.id ?? "draft-room",
                                                name: previewName,
                                                privacy,
                                                guestsAllowed,
                                                bounds: draftBounds,
                                                outsideMap:
                                                    liveBoundsIssues.length >
                                                    0,
                                            },
                                        ]}
                                        label={t("roomDialog.previewLabel")}
                                        spawnLabel={t(
                                            "workspaces.map.spawnLabel",
                                        )}
                                        className="[&>svg]:max-h-[220px]"
                                    />
                                </div>
                            ) : null}

                            {fieldErrors.bounds ? (
                                <p
                                    role="alert"
                                    className="font-inter text-12 leading-4 text-destructive"
                                >
                                    {fieldErrors.bounds}
                                </p>
                            ) : null}

                            <div className="grid gap-3 sm:grid-cols-2">
                                <BoundsField
                                    id="room-dialog-bounds-x"
                                    label={t("roomDialog.x")}
                                    hint={t("roomDialog.xAllowed", {
                                        max: formatAmount(maxX),
                                    })}
                                    error={fieldErrors["bounds.x"]}
                                    value={boundsX}
                                    rangeMin={0}
                                    rangeMax={maxX}
                                    disabled={disabled}
                                    onChange={(value) => {
                                        setBoundsX(value);
                                        clearBoundsErrors();
                                    }}
                                />
                                <BoundsField
                                    id="room-dialog-bounds-y"
                                    label={t("roomDialog.y")}
                                    hint={t("roomDialog.yAllowed", {
                                        max: formatAmount(maxY),
                                    })}
                                    error={fieldErrors["bounds.y"]}
                                    value={boundsY}
                                    rangeMin={0}
                                    rangeMax={maxY}
                                    disabled={disabled}
                                    onChange={(value) => {
                                        setBoundsY(value);
                                        clearBoundsErrors();
                                    }}
                                />
                                <BoundsField
                                    id="room-dialog-bounds-w"
                                    label={t("roomDialog.width")}
                                    hint={t("roomDialog.widthAllowed", {
                                        max: formatAmount(maxWidth),
                                    })}
                                    error={fieldErrors["bounds.w"]}
                                    value={boundsW}
                                    rangeMin={1}
                                    rangeMax={maxWidth}
                                    disabled={disabled}
                                    onChange={(value) => {
                                        setBoundsW(value);
                                        clearBoundsErrors();
                                    }}
                                />
                                <BoundsField
                                    id="room-dialog-bounds-h"
                                    label={t("roomDialog.height")}
                                    hint={t("roomDialog.heightAllowed", {
                                        max: formatAmount(maxHeight),
                                    })}
                                    error={fieldErrors["bounds.h"]}
                                    value={boundsH}
                                    rangeMin={1}
                                    rangeMax={maxHeight}
                                    disabled={disabled}
                                    onChange={(value) => {
                                        setBoundsH(value);
                                        clearBoundsErrors();
                                    }}
                                />
                            </div>
                        </section>

                        <section className="flex flex-col gap-2.5">
                            <h3 className="font-inter text-15 leading-6 font-semibold text-gray-950">
                                {t("roomDialog.permissions")}
                            </h3>
                            <div className="grid gap-2.5 sm:grid-cols-2">
                                <PermissionRow
                                    label={t("roomDialog.guestsAllowed")}
                                    checked={guestsAllowed}
                                    onCheckedChange={setGuestsAllowed}
                                    disabled={disabled}
                                />
                                <PermissionRow
                                    label={t("roomDialog.microphoneAllowed")}
                                    checked={microphoneAllowed}
                                    onCheckedChange={setMicrophoneAllowed}
                                    disabled={disabled}
                                />
                                <PermissionRow
                                    label={t("roomDialog.cameraAllowed")}
                                    checked={cameraAllowed}
                                    onCheckedChange={setCameraAllowed}
                                    disabled={disabled}
                                />
                                <PermissionRow
                                    label={t("roomDialog.screenShareAllowed")}
                                    checked={screenShareAllowed}
                                    onCheckedChange={setScreenShareAllowed}
                                    disabled={disabled}
                                />
                                <PermissionRow
                                    label={t("roomDialog.recordingAllowed")}
                                    checked={recordingAllowed}
                                    onCheckedChange={setRecordingAllowed}
                                    disabled={disabled}
                                />
                            </div>
                        </section>

                        <section className="flex flex-col gap-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-col gap-1">
                                    <h3 className="font-inter text-15 leading-6 font-semibold text-gray-950">
                                        {t("roomDialog.members")}
                                    </h3>
                                    <p className="font-inter text-12 leading-5 text-gray-400">
                                        {t("roomDialog.membersHint")}
                                    </p>
                                </div>
                                <span className="font-inter text-12 leading-4 text-gray-400">
                                    {t("roomDialog.selectedMembers", {
                                        count: memberIds.length,
                                    })}
                                </span>
                            </div>

                            {fieldErrors.memberIds ? (
                                <p
                                    role="alert"
                                    className="font-inter text-12 leading-4 text-destructive"
                                >
                                    {fieldErrors.memberIds}
                                </p>
                            ) : null}

                            {readOnly ? (
                                (room?.members.length ?? 0) > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {room?.members.map((member) => (
                                            <span
                                                key={member.id}
                                                className="inline-flex items-center rounded-full bg-muted px-3 py-1 font-inter text-13 leading-5 text-gray-950"
                                            >
                                                {member.name || member.id}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="font-inter text-13 leading-5 text-gray-400">
                                        {t("roomDialog.noMembers")}
                                    </p>
                                )
                            ) : membersQuery.isPending ? (
                                <div className="flex flex-col gap-2 rounded-lg border border-dashboard-members-border p-3">
                                    <Skeleton className="h-5 w-40 max-w-full" />
                                    <Skeleton className="h-5 w-52 max-w-full" />
                                    <Skeleton className="h-5 w-36 max-w-full" />
                                </div>
                            ) : membersQuery.isError ? (
                                <div
                                    role="alert"
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2"
                                >
                                    <p className="font-inter text-13 leading-5 text-destructive">
                                        {t("roomDialog.membersLoadFailed")}
                                    </p>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => void membersQuery.refetch()}
                                        isLoading={membersQuery.isFetching}
                                        loadingText={t("roomDialog.retry")}
                                    >
                                        {t("roomDialog.retry")}
                                    </Button>
                                </div>
                            ) : members.length === 0 ? (
                                <p className="font-inter text-13 leading-5 text-gray-400">
                                    {t("roomDialog.noMembers")}
                                </p>
                            ) : (
                                <div className="flex max-h-44 flex-col gap-1 overflow-y-auto rounded-lg border border-dashboard-members-border p-2">
                                    {members.map((member) => {
                                        const label =
                                            member.user.name ||
                                            member.user.phone ||
                                            member.id;
                                        const checked = memberIds.includes(
                                            member.id,
                                        );
                                        return (
                                            <label
                                                key={member.id}
                                                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 font-inter text-14 leading-5 text-gray-950 hover:bg-muted/50"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() =>
                                                        toggleMember(member.id)
                                                    }
                                                    disabled={isPending}
                                                    className="size-4 accent-[#2F8BFF]"
                                                />
                                                <span>{label}</span>
                                            </label>
                                        );
                                    })}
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
                            {readOnly
                                ? t("roomDialog.close")
                                : t("roomDialog.cancel")}
                        </Button>
                        {readOnly ? null : (
                            <Button
                                type="submit"
                                variant="gradient"
                                className="text-white"
                                isLoading={isPending}
                                loadingText={t("roomDialog.saving")}
                            >
                                {isEdit
                                    ? t("roomDialog.save")
                                    : t("roomDialog.create")}
                            </Button>
                        )}
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
