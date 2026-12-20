"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";
import { cn } from "@/lib/utils";

import { ACCESS_LINKS } from "../data/access-links-data";
import type { AccessLink, AccessLinkStatus } from "../types";

interface StatusConfig {
    label: string;
    className: string;
    dotClassName: string;
}

const STATUS_STYLES: Record<
    AccessLinkStatus,
    { className: string; dotClassName: string }
> = {
    active: {
        className: "bg-[#EAF5EF] text-[#328765]",
        dotClassName: "bg-[#26966D]",
    },
    used: {
        className: "bg-[#EDF3FB] text-[#5487C5]",
        dotClassName: "bg-[#438BEA]",
    },
    expired: {
        className: "bg-[#F8F0EA] text-[#A76B3C]",
        dotClassName: "bg-[#B66B32]",
    },
    revoked: {
        className: "bg-[#FCEEEE] text-[#C45C5C]",
        dotClassName: "bg-[#C45C5C]",
    },
};

export function AccessLinksTable() {
    const t = useTranslations("dashboardAdminAccessLink");
    const [links, setLinks] = useState<AccessLink[]>(ACCESS_LINKS);

    const handleRevoke = (id: string) => {
        setLinks((currentLinks) =>
            currentLinks.map((link) =>
                link.id === id
                    ? { ...link, status: "revoked" }
                    : link,
            ),
        );
    };

    const getStatusConfig = (
        status: AccessLinkStatus,
    ): StatusConfig => ({
        label: t(`status.${status}`),
        ...STATUS_STYLES[status],
    });

    const columns: DataTableColumn<AccessLink>[] = [
        {
            id: "link",
            header: t("table.link"),
            width: 260,
            grow: true,
            cell: (row) => (
                <span
                    dir="ltr"
                    className="block truncate text-start font-inter text-[13px] font-medium text-[#292929]"
                    title={row.link}
                >
                    {row.link}
                </span>
            ),
        },
        {
            id: "type",
            header: t("table.type"),
            width: 108,
            cell: (row) => (
                <span className="block truncate font-inter text-[13px] text-[#333]">
                    {t(`types.${row.type}`)}
                </span>
            ),
        },
        {
            id: "destination",
            header: t("table.destination"),
            width: 112,
            cell: (row) => (
                <span className="block truncate font-inter text-[13px] text-[#333]">
                    {t(`destinations.${row.destination}`)}
                </span>
            ),
        },
        {
            id: "expires",
            header: t("table.expires"),
            width: 86,
            cell: (row) => (
                <span className="whitespace-nowrap font-inter text-[13px] text-[#333]">
                    {t(`expires.${row.expires}`)}
                </span>
            ),
        },
        {
            id: "usage",
            header: t("table.usage"),
            width: 72,
            cell: (row) => (
                <span
                    dir="ltr"
                    className="whitespace-nowrap font-inter text-[13px] text-[#333]"
                >
                    {row.usage}
                </span>
            ),
        },
        {
            id: "status",
            header: t("table.status"),
            width: 88,
            cell: (row) => {
                const status = getStatusConfig(row.status);

                return (
                    <span
                        className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-inter text-[11px] font-medium leading-none",
                            status.className,
                        )}
                    >
                        <span
                            className={cn(
                                "size-1.5 rounded-full",
                                status.dotClassName,
                            )}
                        />
                        {status.label}
                    </span>
                );
            },
        },
        {
            id: "actions",
            header: "",
            width: 76,
            cell: (row) =>
                row.status === "active" ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleRevoke(row.id)}
                        className="h-8 min-w-[72px] rounded-[8px] border-[#CFCFCF] bg-white px-2 font-inter text-[13px] font-normal text-[#777] hover:bg-gray-50 hover:text-[#333]"
                    >
                        {t("actions.revoke")}
                    </Button>
                ) : null,
        },
    ];

    return (
        <div className="rounded-[20px] border border-[#D9D9D9] bg-white p-3 sm:p-4">
            <DataTable
                columns={columns}
                rows={links}
                rowKey={(row) => row.id}
                rowHeight={52}
                headerHeight={30}
                columnGap={12}
                headerBodyGap={0}
                className="w-full"
                headerClassName="bg-[#F3F3F3]"
                rowClassName={() =>
                    "rounded-none border-b border-[#E7E7E7] !bg-white last:border-b-0"
                }
                emptyMessage={t("table.empty")}
            />
        </div>
    );
}