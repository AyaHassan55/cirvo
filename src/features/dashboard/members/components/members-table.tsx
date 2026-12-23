"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";

import type { Member, MemberStatus } from "../types";
import {
    getMemberPresence,
    getMemberTeamNames,
} from "../utils/members";
import { MemberAvatar } from "./member-avatar";
import { EditMemberDialog } from "./edit-member-dialog";
import { RevokeMemberSessionsDialog } from "./revoke-member-sessions-dialog";

const PRESENCE_DOT_CLASS = {
    online: "bg-success-500",
    offline: "bg-gray-400",
} as const;

const STATUS_PILL_CLASS: Record<MemberStatus, string> = {
    active: "bg-dashboard-members-active/15 text-dashboard-members-active",
    invited: "bg-dashboard-members-pending/15 text-dashboard-members-pending",
    suspended: "bg-warning-500/15 text-warning-500",
    deactivated: "bg-muted text-muted-foreground",
};

const ROLE_KEYS: Record<Member["role"], string> = {
    admin: "members.roles.admin",
    mentor: "members.roles.mentor",
    student: "members.roles.student",
};

interface MembersTableProps {
    members: Member[];
    loading?: boolean;
    emptyMessage: string;
}

export function MembersTable({
    members,
    loading = false,
    emptyMessage,
}: MembersTableProps) {
    const t = useTranslations("dashboard");
    const tMembers = useTranslations("dashboard.members");
    const [editingMember, setEditingMember] = useState<Member | null>(null);
    const [revokingMember, setRevokingMember] = useState<Member | null>(null);

    const header = (label: string) => (
        <span className="font-inter whitespace-nowrap">{label}</span>
    );

    const columns: DataTableColumn<Member>[] = [
        {
            id: "member",
            header: header(t("members.columns.member")),
            width: 262,
            grow: true,
            cell: (member) => {
                const teamNames = getMemberTeamNames(member);
                return (
                    <span className="flex min-w-0 items-center gap-2.5">
                        <MemberAvatar
                            avatar={member.user.avatar}
                            name={member.user.name}
                            decorative
                        />
                        <span className="flex min-w-0 flex-col gap-px">
                            <span className="truncate font-inter text-14 leading-5 font-medium text-gray-950">
                                {member.user.name}
                            </span>
                            <span className="truncate font-inter text-12 leading-4 text-gray-400">
                                {teamNames.length > 0
                                    ? teamNames.join(", ")
                                    : t("members.noTeam")}
                            </span>
                        </span>
                    </span>
                );
            },
        },
        {
            id: "mobile",
            header: header(t("members.columns.mobile")),
            width: 150,
            cell: (member) => (
                <span
                    dir="ltr"
                    className="block truncate font-inter text-14 leading-5 text-gray-400"
                >
                    {member.user.phone ?? "—"}
                </span>
            ),
        },
        {
            id: "role",
            header: header(t("members.columns.role")),
            width: 110,
            cell: (member) => (
                <span className="inline-flex h-8 w-fit items-center rounded-full bg-muted px-3 font-inter text-12-5 leading-5 font-medium text-foreground">
                    {t(ROLE_KEYS[member.role])}
                </span>
            ),
        },
        {
            id: "team",
            header: header(t("members.columns.team")),
            width: 130,
            cell: (member) => {
                const teamNames = getMemberTeamNames(member);
                return (
                    <span className="block truncate font-inter text-14 leading-5 text-gray-950">
                        {teamNames.length > 0
                            ? teamNames.join(", ")
                            : t("members.noTeam")}
                    </span>
                );
            },
        },
        {
            id: "presence",
            header: header(t("members.columns.presence")),
            width: 110,
            cell: (member) => {
                const presence = getMemberPresence(member.lastSeenAt);
                return (
                    <span className="flex min-w-0 items-center gap-1.75">
                        <span
                            aria-hidden
                            className={`size-2 shrink-0 rounded-full ${PRESENCE_DOT_CLASS[presence]}`}
                        />
                        <span className="truncate font-inter text-14 leading-5 text-gray-950">
                            {t(`members.presence.${presence}`)}
                        </span>
                    </span>
                );
            },
        },
        {
            id: "membership",
            header: header(t("members.columns.membership")),
            width: 130,
            cell: (member) => (
                <span
                    className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-readex text-12-5 leading-[1.55] ${STATUS_PILL_CLASS[member.status]}`}
                >
                    <span
                        aria-hidden
                        className="size-1.5 shrink-0 rounded-full bg-current"
                    />
                    {t(`members.status.${member.status}`)}
                </span>
            ),
        },
        {
            id: "action",
            header: <span aria-hidden className="block h-4 w-px" />,
            width: 140,
            cell: (member) => (
                <span className="flex gap-1">
                    <button
                        type="button"
                        onClick={() => setEditingMember(member)}
                        className="h-10 rounded-8 border border-gray-300 bg-transparent px-3 font-pjs text-14 font-semibold text-gray-600"
                    >
                        {tMembers("editMember")}
                    </button>
                    <button
                        type="button"
                        onClick={() => setRevokingMember(member)}
                        aria-label={`${t("members.revokeSessions")}: ${member.user.name}`}
                        className="h-10 rounded-8 border border-gray-300 bg-transparent px-3 font-pjs text-14 font-semibold text-destructive"
                    >
                        {t("members.revokeSessions")}
                    </button>
                </span>
            ),
        },
    ];

    return (
        <>
            <DataTable
                columns={columns}
                rows={members}
                rowKey={(member) => member.id}
                rowHeight={65}
                headerHeight={39}
                columnGap={12}
                headerBodyGap={0}
                rowClassName="rounded-none bg-transparent"
                loading={loading}
                emptyMessage={emptyMessage}
            />
            {editingMember ? (
                <EditMemberDialog
                    member={editingMember}
                    onClose={() => setEditingMember(null)}
                />
            ) : null}
            {revokingMember ? (
                <RevokeMemberSessionsDialog
                    member={revokingMember}
                    onClose={() => setRevokingMember(null)}
                />
            ) : null}
        </>
    );
}
