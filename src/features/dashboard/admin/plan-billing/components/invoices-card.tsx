import { useTranslations } from "next-intl";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";

import { INVOICES } from "../data/plan-billing-data";
import type { Invoice } from "../types";
import { InvoiceStatusPill } from "./invoice-status-pill";

/**
 * "Invoices" card (Figma 360:18668 → table 360:18671). The shared `DataTable`
 * is reused with the Figma body geometry: 26px column gap, 39px header,
 * 65px rows, `#F2F2F3` header, transparent rows separated by `#DDE3F2`.
 */
export function InvoicesCard() {
    const t = useTranslations("dashboardAdminPlanBilling");

    const columns: DataTableColumn<Invoice>[] = [
        {
            id: "month",
            header: t("invoices.table.month"),
            width: 445,
            grow: true,
            cell: (row) => (
                <span className="block truncate font-inter text-14 leading-5 text-gray-950">
                    {t(`invoices.months.${row.month}`)}
                </span>
            ),
        },
        {
            id: "plan",
            header: t("invoices.table.plan"),
            width: 200,
            cell: (row) => (
                <span className="block truncate font-inter text-14 leading-5 text-gray-950">
                    {t(`invoices.plans.${row.plan}`)}
                </span>
            ),
        },
        {
            id: "amount",
            header: t("invoices.table.amount"),
            width: 120,
            cell: (row) => (
                <span
                    dir="ltr"
                    className="block truncate font-inter text-14 leading-5 text-gray-950"
                >
                    {row.amount}
                </span>
            ),
        },
        {
            id: "status",
            header: t("invoices.table.status"),
            width: 120,
            cell: (row) => (
                <InvoiceStatusPill
                    status={row.status}
                    label={t(`invoices.status.${row.status}`)}
                />
            ),
        },
        {
            id: "action",
            header: "",
            width: 65,
            cell: () => (
                <Button
                    type="button"
                    variant="outline"
                    className="h-10 w-[65px] rounded-lg px-2 font-pjs text-14 font-semibold text-gray-400"
                >
                    {t("invoices.downloadPdf")}
                </Button>
            ),
        },
    ];

    return (
        <section className="flex flex-col gap-3.5 rounded-3xl border border-[#C3C6CA] bg-white p-5">
            <h2 className="font-inter text-16 font-semibold leading-5.5 text-gray-950">
                {t("invoices.title")}
            </h2>

            <DataTable
                columns={columns}
                rows={INVOICES}
                rowKey={(row) => row.id}
                rowHeight={65}
                headerHeight={39}
                columnGap={26}
                headerBodyGap={0}
                className="w-full"
                headerClassName="bg-[#F2F2F3] dark:bg-muted"
                rowClassName="rounded-none border-b border-dashboard-members-border !bg-transparent"
                emptyMessage={t("invoices.table.empty")}
            />
        </section>
    );
}
