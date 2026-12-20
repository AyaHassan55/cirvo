"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { MEMBERS, filterMembers } from "../data/members-data";
import type {
    MemberFilter,
    MemberRole,
    MemberRow,
    MembersTeamFilter,
} from "../types";
import { MembersControls } from "./members-controls";
import { MembersTable } from "./members-table";


export function MembersDashboard() {
    const t = useTranslations("dashboard");
    const [filter, setFilter] = useState<MemberFilter>("all");
    const [team, setTeam] = useState<MembersTeamFilter>("all");
    const [rows, setRows] = useState<MemberRow[]>(() => [...MEMBERS]);

    const visibleRows = useMemo(
        () => filterMembers(rows, filter, team),
        [rows, filter, team],
    );

    const handleRoleChange = (id: string, role: MemberRole) => {
        setRows((current) =>
            current.map((row) => (row.id === id ? { ...row, role } : row)),
        );
    };

    const handleRevokeSessions = (member: MemberRow) => {
        toast.success(t("members.revoked", { name: member.name }));
    };

    return (
        <section className="flex min-w-0 flex-col gap-3.5 rounded-[14px] border border-dashboard-members-border bg-card p-5">
            <MembersControls
                filter={filter}
                team={team}
                onFilterChange={setFilter}
                onTeamChange={setTeam}
            />
            <MembersTable
                rows={visibleRows}
                onRoleChange={handleRoleChange}
                onRevokeSessions={handleRevokeSessions}
            />
        </section>
    );
}
