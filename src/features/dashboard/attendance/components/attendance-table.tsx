"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/ui/input";
import {
    AvatarCell,
    BadgeCell,
    DataTable,
    MutedCell,
    TextCell,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import {
    AppSelect,
    type AppSelectOption,
} from "@/features/dashboard/shared/components/app-select";

import { roleOptions, statusOptions } from "../data/attendance-data";
import { useAttendanceRecords } from "../hooks/use-attendance";
import type {
    AttendanceFilterOption,
    AttendanceRecordFilters,
    AttendanceRecordResource,
    AttendanceRole,
    AttendanceStatus,
} from "../types";
import {
    formatSecondsDuration,
    formatTimeRange,
    formatTimeValue,
    getAttendanceErrorMessage,
    getConnectedRatio,
    getInitials,
} from "../utils/attendance";

const STATUS_COLORS: Record<AttendanceStatus, string> = {
    ontime: "#0ea371",
    late: "#d98a00",
    pending: "#d98a00",
    excused: "#2f8bff",
    absent: "#e0435c",
    partial: "#2f8bff",
};

const PROGRESS_GRADIENT =
    "linear-gradient(90deg, #9b5cff 0%, #2f8bff 55%, #12d6f2 100%)";

const EMPTY_RECORDS: AttendanceRecordResource[] = [];

interface AttendanceTableProps {
    organizationId: string | null;
}

function getTranslatedOptions(
    options: AttendanceFilterOption[],
    translate: (key: string) => string,
): AppSelectOption[] {
    return options.map(({ value, labelKey }) => ({
        value,
        label: translate(labelKey),
    }));
}

export function AttendanceTable({ organizationId }: AttendanceTableProps) {
    const t = useTranslations("dashboard");
    const tAttendance = useTranslations("dashboardAttendance");
    const tFeedback = useTranslations("dashboardAttendance.feedback");

    const [date, setDate] = useState("");
    const [team, setTeam] = useState("all");
    const [role, setRole] = useState<AttendanceRole | "all">("all");
    const [status, setStatus] = useState<AttendanceStatus | "all">("all");

    const filters = useMemo<AttendanceRecordFilters>(
        () => ({
            from: date || undefined,
            to: date || undefined,
            role,
            status,
        }),
        [date, role, status],
    );

    const query = useAttendanceRecords(organizationId, filters);
    const records = query.data?.items ?? EMPTY_RECORDS;

    const teamSelectOptions = useMemo<AppSelectOption[]>(() => {
        const teams = new Map<string, string>();
        for (const record of records) {
            if (record.teamName && !teams.has(record.teamName)) {
                teams.set(record.teamName, record.teamName);
            }
        }
        return [
            { value: "all", label: t("filter.allTeams") },
            ...Array.from(teams.entries()).map(([value, label]) => ({
                value,
                label,
            })),
        ];
    }, [records, t]);

    const roleSelectOptions = useMemo(
        () => getTranslatedOptions(roleOptions, t),
        [t],
    );

    const statusSelectOptions = useMemo(
        () => getTranslatedOptions(statusOptions, t),
        [t],
    );

    const effectiveTeam = teamSelectOptions.some(
        (option) => option.value === team,
    )
        ? team
        : "all";

    const filteredRows = useMemo(
        () =>
            records.filter(
                (record) =>
                    (effectiveTeam === "all" ||
                        record.teamName === effectiveTeam),
            ),
        [records, effectiveTeam],
    );

    const columns: DataTableColumn<AttendanceRecordResource>[] = useMemo(
        () => [
            {
                id: "member",
                header: t("attendance.columns.member"),
                width: 158,
                cell: (record) => (
                    <AvatarCell
                        initials={getInitials(record.memberName)}
                        name={
                            record.memberName ||
                            tAttendance("table.unknownMember")
                        }
                        meta={
                            record.memberRole
                                ? t(`attendance.roles.${record.memberRole}`)
                                : undefined
                        }
                        avatarClassName="bg-dashboard-team-violet"
                    />
                ),
            },
            {
                id: "team",
                header: t("attendance.columns.team"),
                width: 74,
                cell: (record) => (
                    <TextCell>{record.teamName ?? "—"}</TextCell>
                ),
            },
            {
                id: "scheduled",
                header: t("attendance.columns.scheduled"),
                width: 138,
                cell: (record) => (
                    <span className="flex flex-col">
                        <span className="text-12 leading-4 text-gray-950">
                            {formatTimeRange(record.startsAt, record.endsAt)}
                        </span>
                        <span className="text-12 leading-4 text-gray-400">
                            {record.localDate}
                        </span>
                    </span>
                ),
            },
            {
                id: "firstJoin",
                header: t("attendance.columns.firstJoin"),
                width: 77,
                cell: (record) => (
                    <MutedCell>{formatTimeValue(record.firstJoinAt)}</MutedCell>
                ),
            },
            {
                id: "lateness",
                header: t("attendance.columns.lateness"),
                width: 56,
                cell: (record) => {
                    const latenessMin = Math.max(
                        0,
                        Math.floor(record.countedLateSeconds / 60),
                    );
                    return (
                        <MutedCell
                            className={
                                latenessMin > 0
                                    ? "text-[#b45309]"
                                    : undefined
                            }
                        >
                            {latenessMin}
                        </MutedCell>
                    );
                },
            },
            {
                id: "connected",
                header: t("attendance.columns.connected"),
                width: 120,
                cell: (record) => {
                    const ratio = getConnectedRatio(
                        record.connectedSeconds,
                        record.startsAt,
                        record.endsAt,
                    );
                    return (
                        <span className="flex flex-col gap-1.25">
                            <span className="text-14 leading-5 text-gray-950">
                                {record.connectedSeconds > 0
                                    ? formatSecondsDuration(
                                          record.connectedSeconds,
                                      )
                                    : "—"}
                            </span>

                            <span className="relative block h-1.5 w-30 overflow-hidden rounded-[9px] bg-[#dde3f2]">
                                <span
                                    className="absolute inset-y-0 inset-s-0 block rounded-[9px]"
                                    style={{
                                        width: `${ratio * 100}%`,
                                        backgroundImage: PROGRESS_GRADIENT,
                                    }}
                                />
                            </span>
                        </span>
                    );
                },
            },
            {
                id: "disconnects",
                header: t("attendance.columns.disconnects"),
                width: 83,
                cell: (record) => (
                    <MutedCell>{record.disconnectCount}</MutedCell>
                ),
            },
            {
                id: "status",
                header: t("attendance.columns.status"),
                width: 87,
                cell: (record) => (
                    <BadgeCell
                        label={t(`attendance.statuses.${record.status}`)}
                        color={STATUS_COLORS[record.status]}
                    />
                ),
            },
        ],
        [t, tAttendance],
    );

    return (
        <>
            <div className="flex flex-wrap items-center gap-2 ps-4">
                <Input
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    aria-label={t("attendance.filters.date")}
                    wrapperClassName="w-fit"
                    className="h-10.5 rounded-[10px] border-[#dde3f2] bg-card px-3 font-readex text-14 text-info-1000"
                />
                {date ? (
                    <button
                        type="button"
                        onClick={() => setDate("")}
                        className="inline-flex h-10.5 items-center gap-1.5 rounded-[10px] border border-[#dde3f2] bg-card px-3 font-readex text-14 text-gray-400 transition-colors hover:border-[#c3c6ca] hover:text-gray-950"
                    >
                        <X aria-hidden className="size-4" />
                        {tAttendance("table.clearDate")}
                    </button>
                ) : null}

                <AppSelect
                    value={effectiveTeam}
                    onValueChange={setTeam}
                    ariaLabel={t("attendance.filters.team")}
                    options={teamSelectOptions}
                />

                <AppSelect
                    value={role}
                    onValueChange={(value) =>
                        setRole(value as AttendanceRole | "all")
                    }
                    ariaLabel={t("attendance.filters.role")}
                    options={roleSelectOptions}
                />

                <AppSelect
                    value={status}
                    onValueChange={(value) =>
                        setStatus(value as AttendanceStatus | "all")
                    }
                    ariaLabel={t("attendance.filters.status")}
                    options={statusSelectOptions}
                />
            </div>

            {query.isError && !query.data ? (
                <DashboardErrorState
                    title={tAttendance("table.loadErrorTitle")}
                    message={getAttendanceErrorMessage(
                        query.error,
                        tFeedback,
                        "loadFailed",
                    )}
                    retryLabel={tFeedback("retry")}
                    retryingLabel={tFeedback("retrying")}
                    isRetrying={query.isFetching}
                    onRetry={() => void query.refetch()}
                />
            ) : (
                <DataTable
                    columns={columns}
                    rows={filteredRows}
                    rowKey={(record) => record.id}
                    loading={query.isPending}
                    emptyMessage={t("attendance.tableEmpty")}
                />
            )}
        </>
    );
}
