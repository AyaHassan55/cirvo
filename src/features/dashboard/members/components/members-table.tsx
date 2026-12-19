"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";

import type {
    MemberMembership,
    MemberPresence,
    MemberRole,
    MemberRow,
} from "../types";

const PRESENCE_DOT_CLASS: Record<MemberPresence, string> = {
    online: "bg-success-500",
    away: "bg-dashboard-members-away",
    offline: "bg-gray-400",
    inMeeting: "bg-error-500",
};

const MEMBERSHIP_PILL_CLASS: Record<MemberMembership, string> = {
    active: "bg-dashboard-members-active/15 text-dashboard-members-active",
    invitePending:
        "bg-dashboard-members-pending/15 text-dashboard-members-pending",
};

interface MembersTableProps {
    rows: MemberRow[];
    onRoleChange: (id: string, role: MemberRole) => void;
    onRevokeSessions: (member: MemberRow) => void;
}


export function MembersTable({
    rows,
    onRoleChange,
    onRevokeSessions,
}: MembersTableProps) {
    const t = useTranslations("dashboard");
    const header = (label: string) => (
        <span className="font-inter whitespace-nowrap">{label}</span>
    );

    const columns: DataTableColumn<MemberRow>[] = [
        {
            id: "member",
            header: header(t("members.columns.member")),
            width: 262,
            grow: true,
            cell: (row) => (
                <span className="flex min-w-0 items-center gap-2.5">
                    <span
                        aria-hidden
                        className="grid size-7.5 shrink-0 place-items-center rounded-full bg-dashboard-team-violet font-readex text-12 font-semibold leading-[1.55] text-white"
                    >
                        {row.initials}
                    </span>
                    <span className="flex min-w-0 flex-col gap-px">
                        <span className="truncate font-inter text-14 font-medium leading-5 text-gray-950">
                            {row.name}
                        </span>
                        <span className="truncate font-inter text-12 leading-4 text-gray-400">
                            {t(`filter.${row.team}`)}
                        </span>
                    </span>
                </span>
            ),
        },
        {
            id: "mobile",
            header: header(t("members.columns.mobile")),
            width: 150,
            cell: (row) => (
                <span className="block truncate font-inter text-14 leading-5 text-gray-400">
                    {row.mobile}
                </span>
            ),
        },
        {
            id: "role",
            header: header(t("members.columns.role")),
            width: 110,
            cell: (row) => (
                <span className="relative inline-flex">
                    <select
                        aria-label={`${t("members.columns.role")}: ${row.name}`}
                        value={row.role}
                        onChange={(event) =>
                            onRoleChange(
                                row.id,
                                event.target.value as MemberRole,
                            )
                        }
                        className={`h-9.5 appearance-none rounded-[10px] border border-dashboard-members-border bg-card ps-3 pe-8 font-inter text-14 leading-5 text-gray-950 outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ${
                            row.role === "mentor" ? "w-25.25" : "w-26.75"
                        }`}
                    >
                        <option value="mentor">
                            {t("attendance.roles.mentor")}
                        </option>
                        <option value="student">
                            {t("attendance.roles.student")}
                        </option>
                    </select>
                    <ChevronDown
                        aria-hidden
                        className="pointer-events-none absolute inset-e-3 top-1/2 size-5 -translate-y-1/2 text-gray-300"
                    />
                </span>
            ),
        },
        {
            id: "team",
            header: header(t("members.columns.team")),
            width: 90,
            cell: (row) => (
                <span className="block truncate font-inter text-14 leading-5 text-gray-950">
                    {t(`filter.${row.team}`)}
                </span>
            ),
        },
        {
            id: "presence",
            header: header(t("members.columns.presence")),
            width: 110,
            cell: (row) => (
                <span className="flex min-w-0 items-center gap-1.75">
                    <span
                        aria-hidden
                        className={`size-2 shrink-0 rounded-full ${PRESENCE_DOT_CLASS[row.presence]}`}
                    />
                    <span className="truncate font-inter text-14 leading-5 text-gray-950">
                        {t(`members.presence.${row.presence}`)}
                    </span>
                </span>
            ),
        },
        {
            id: "membership",
            header: header(t("members.columns.membership")),
            width: 120,
            cell: (row) => (
                <span
                    className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-readex text-12-5 leading-[1.55] ${MEMBERSHIP_PILL_CLASS[row.membership]}`}
                >
                    <span
                        aria-hidden
                        className="size-1.5 shrink-0 rounded-full bg-current"
                    />
                    {t(`members.membership.${row.membership}`)}
                </span>
            ),
        },
        {
            id: "action",
            header: (
                <span aria-hidden className="block h-4 w-px" />
            ),
            width: 140,
            cell: (row) => (
                <button
                    type="button"
                    onClick={() => onRevokeSessions(row)}
                    className="h-10 w-full rounded-8 border border-gray-300 bg-transparent px-4 font-pjs text-14 leading-none font-semibold text-gray-400 transition-colors hover:bg-gray-25 hover:text-gray-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                >
                    {t("members.revokeSessions")}
                </button>
            ),
        },
    ];

    return (
        <DataTable
            columns={columns}
            rows={rows}
            rowKey={(row) => row.id}
            rowHeight={65}
            headerHeight={39}
            columnGap={12}
            headerBodyGap={0}
            rowClassName="rounded-none bg-transparent"
            emptyMessage={t("members.tableEmpty")}
        />
    );
}
