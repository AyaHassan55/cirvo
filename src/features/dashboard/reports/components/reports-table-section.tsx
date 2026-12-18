import { getTranslations } from "next-intl/server";

import {
    AvatarCell,
    DataTable,
    TextCell,
    type DataTableColumn,
} from "@/components/shared/data-table";

import type { ReportRow } from "../types";

/** Same fill as the attendance table's connected-time bar (Figma gradient). */
const PROGRESS_GRADIENT =
    "linear-gradient(90deg, #9b5cff 0%, #2f8bff 55%, #12d6f2 100%)";

interface ReportsTableSectionProps {
    rows: ReportRow[];
}

/**
 * "By member" card (Figma node 360:20108): header over the shared
 * `DataTable` with the Reports table metrics — 36px header, 62px transparent
 * rows, 12px column gap, the Member column absorbing leftover width.
 */
export async function ReportsTableSection({ rows }: ReportsTableSectionProps) {
    const t = await getTranslations("dashboard");

    /** Single-line headers (the design overflows "Connected / scheduled" by 3px). */
    const header = (label: string) => (
        <span className="whitespace-nowrap">{label}</span>
    );

    const columns: DataTableColumn<ReportRow>[] = [
        {
            id: "member",
            header: header(t("reports.table.columns.member")),
            width: 342,
            grow: true,
            cell: (row) => (
                <AvatarCell
                    initials={row.initials}
                    name={row.name}
                    meta={t(`filter.${row.team}`)}
                    avatarClassName="bg-dashboard-team-violet"
                />
            ),
        },
        {
            id: "role",
            header: header(t("reports.table.columns.role")),
            width: 90,
            cell: (row) => (
                <TextCell className="font-medium">
                    {t(`attendance.roles.${row.role}`)}
                </TextCell>
            ),
        },
        {
            id: "sessions",
            header: header(t("reports.table.columns.sessions")),
            width: 90,
            cell: (row) => <TextCell className="font-medium">{row.sessions}</TextCell>,
        },
        {
            id: "punctuality",
            header: header(t("reports.table.columns.punctuality")),
            width: 140,
            cell: (row) => (
                <span className="flex items-center gap-2.5">
                    <span
                        aria-hidden
                        className="block h-1.5 w-20 overflow-hidden rounded-[9px] bg-gray-200"
                    >
                        <span
                            className="block h-full rounded-[9px]"
                            style={{
                                width: `${row.punctuality}%`,
                                backgroundImage: PROGRESS_GRADIENT,
                            }}
                        />
                    </span>
                    <span className="font-readex text-14 leading-[1.55] text-gray-950">
                        {row.punctuality}%
                    </span>
                </span>
            ),
        },
        {
            id: "avgLateness",
            header: header(t("reports.table.columns.avgLateness")),
            width: 110,
            cell: (row) => (
                <TextCell className="font-medium">{row.avgLateness}</TextCell>
            ),
        },
        {
            id: "connected",
            header: header(t("reports.table.columns.connectedScheduled")),
            width: 130,
            cell: (row) => (
                <TextCell className="font-medium">{row.connected}</TextCell>
            ),
        },
        {
            id: "leftEarly",
            header: header(t("reports.table.columns.leftEarly")),
            width: 80,
            cell: (row) => (
                <TextCell className="font-medium">{row.leftEarly}</TextCell>
            ),
        },
    ];

    return (
        <section className="flex min-h-[787px] flex-col gap-3.5 rounded-[14px] border border-gray-200 bg-card p-5">
            <h2 className="font-inter text-16 font-semibold leading-[22px] text-gray-950">
                {t("reports.table.title")}
            </h2>

            <DataTable
                columns={columns}
                rows={rows}
                rowKey={(row) => row.id}
                rowHeight={62}
                headerHeight={36}
                columnGap={12}
                headerBodyGap={0}
                rowClassName="rounded-none bg-transparent"
                emptyMessage={t("reports.table.empty")}
            />
        </section>
    );
}
