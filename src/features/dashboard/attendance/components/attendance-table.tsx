
"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import {
    ActionCell,
    AvatarCell,
    BadgeCell,
    DataTable,
    MutedCell,
    TextCell,
    type DataTableColumn,
} from "@/components/shared/data-table";
import {
    AppSelect,
    type AppSelectOption,
} from "@/features/dashboard/shared/components/app-select"

import {
    roleOptions,
    statusOptions,
    teamOptions,
} from "../data/attendance-data";
import type {
    AttendanceFilterOption,
    AttendanceRow,
    AttendanceStatus,
} from "../types";

const STATUS_COLORS: Record<AttendanceStatus, string> = {
    ontime: "#0ea371",
    late: "#d98a00",
    pending: "#d98a00",
    excused: "#2f8bff",
    absent: "#e0435c",
    partial: "#2f8bff",
};

const TEAM_LABEL_KEYS: Record<AttendanceRow["team"], string> = {
    frontend: "filter.frontend",
    backend: "filter.backend",
    uiux: "filter.uiux",
};

const PROGRESS_GRADIENT =
    "linear-gradient(90deg, #9b5cff 0%, #2f8bff 55%, #12d6f2 100%)";

interface AttendanceTableProps {
    rows: AttendanceRow[];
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

export function AttendanceTable({ rows }: AttendanceTableProps) {
    const t = useTranslations("dashboard");

    const [date, setDate] = useState(() => rows[0]?.date ?? "");
    const [team, setTeam] = useState("all");
    const [role, setRole] = useState("all");
    const [status, setStatus] = useState("all");

    const dateOptions = useMemo<AppSelectOption[]>(
        () =>
            Array.from(new Set(rows.map((row) => row.date))).map((value) => ({
                value,
                label: value,
            })),
        [rows],
    );

    const teamSelectOptions = useMemo(
        () => getTranslatedOptions(teamOptions, t),
        [t],
    );

    const roleSelectOptions = useMemo(
        () => getTranslatedOptions(roleOptions, t),
        [t],
    );

    const statusSelectOptions = useMemo(
        () => getTranslatedOptions(statusOptions, t),
        [t],
    );

    const filteredRows = useMemo(
        () =>
            rows.filter(
                (row) =>
                    row.date === date &&
                    (team === "all" || row.team === team) &&
                    (role === "all" || row.role === role) &&
                    (status === "all" || row.status === status),
            ),
        [rows, date, team, role, status],
    );

    const columns: DataTableColumn<AttendanceRow>[] = useMemo(
        () => [
            {
                id: "member",
                header: t("attendance.columns.member"),
                width: 158,
                cell: (row) => (
                    <AvatarCell
                        initials={row.initials}
                        name={row.name}
                        meta={t(`attendance.roles.${row.role}`)}
                        avatarClassName="bg-dashboard-team-violet"
                    />
                ),
            },
            {
                id: "team",
                header: t("attendance.columns.team"),
                width: 74,
                cell: (row) => (
                    <TextCell>{t(TEAM_LABEL_KEYS[row.team])}</TextCell>
                ),
            },
            {
                id: "scheduled",
                header: t("attendance.columns.scheduled"),
                width: 116,
                cell: (row) => <MutedCell>{row.scheduled}</MutedCell>,
            },
            {
                id: "firstJoin",
                header: t("attendance.columns.firstJoin"),
                width: 77,
                cell: (row) => <MutedCell>{row.firstJoin ?? "—"}</MutedCell>,
            },
            {
                id: "lateness",
                header: t("attendance.columns.lateness"),
                width: 56,
                cell: (row) => (
                    <MutedCell
                        className={
                            row.latenessMin > 0 ? "text-[#b45309]" : undefined
                        }
                    >
                        {row.latenessMin}
                    </MutedCell>
                ),
            },
            {
                id: "connected",
                header: t("attendance.columns.connected"),
                width: 120,
                cell: (row) => (
                    <span className="flex flex-col gap-1.25">
                        <span className="text-14 leading-5 text-gray-950">
                            {row.connectedLabel ?? "—"}
                        </span>

                        <span className="relative block h-1.5 w-30 overflow-hidden rounded-[9px] bg-[#dde3f2]">
                            <span
                                className="absolute inset-y-0 start-0 block rounded-[9px]"
                                style={{
                                    width: `${row.connectedRatio * 100}%`,
                                    backgroundImage: PROGRESS_GRADIENT,
                                }}
                            />
                        </span>
                    </span>
                ),
            },
            {
                id: "disconnects",
                header: t("attendance.columns.disconnects"),
                width: 83,
                cell: (row) => <MutedCell>{row.disconnects}</MutedCell>,
            },
            {
                id: "status",
                header: t("attendance.columns.status"),
                width: 87,
                cell: (row) => (
                    <BadgeCell
                        label={t(`attendance.statuses.${row.status}`)}
                        color={STATUS_COLORS[row.status]}
                    />
                ),
            },
            {
                id: "action",
                header: (
                    <span className="sr-only">
                        {t("attendance.adjust")}
                    </span>
                ),
                width: 87,
                cell: () => (
                    <ActionCell>
                        <button
                            type="button"
                            className="h-10 w-21.75 rounded-lg border border-gray-300 px-2 font-pjs text-14 font-semibold text-gray-400 transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                        >
                            {t("attendance.adjust")}
                        </button>
                    </ActionCell>
                ),
            },
        ],
        [t],
    );

    return (
        <>
            <div className="flex flex-wrap items-center gap-2 ps-4">
                <AppSelect
                    value={date}
                    onValueChange={setDate}
                    ariaLabel={t("attendance.filters.date")}
                    placeholder={t("attendance.filters.date")}
                    options={dateOptions}
                />

                <AppSelect
                    value={team}
                    onValueChange={setTeam}
                    ariaLabel={t("attendance.filters.team")}
                    options={teamSelectOptions}
                />

                <AppSelect
                    value={role}
                    onValueChange={setRole}
                    ariaLabel={t("attendance.filters.role")}
                    options={roleSelectOptions}
                />

                <AppSelect
                    value={status}
                    onValueChange={setStatus}
                    ariaLabel={t("attendance.filters.status")}
                    options={statusSelectOptions}
                />
            </div>

            <DataTable
                columns={columns}
                rows={filteredRows}
                rowKey={(row) => row.id}
                emptyMessage={t("attendance.tableEmpty")}
            />
        </>
    );
}
