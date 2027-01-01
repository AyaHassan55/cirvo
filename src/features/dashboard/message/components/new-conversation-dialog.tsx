"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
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
import { MemberAvatar } from "@/features/dashboard/members/components/member-avatar";
import type { Member } from "@/features/dashboard/members/types";
import { getMembersErrorMessage } from "@/features/dashboard/members/utils/members";

import { useCreateConversation } from "../hooks/use-create-conversation";
import { useMessageMembers } from "../hooks/use-message-members";

interface NewConversationDialogProps {
    currentUserId: string | null;
    onClose: () => void;
    onCreated: (conversationId: string | null) => void;
}

export function NewConversationDialog({
    currentUserId,
    onClose,
    onCreated,
}: NewConversationDialogProps) {
    const t = useTranslations("dashboard");
    const tRoles = useTranslations("dashboard.members.roles");
    const tMembersFeedback = useTranslations("dashboard.members.feedback");
    const tFeedback = useTranslations("dashboard.messages.feedback");

    const membersQuery = useMessageMembers();
    const { createConversation, isPending } = useCreateConversation();
    const [search, setSearch] = useState("");
    const [selectedMember, setSelectedMember] = useState<Member | null>(null);

    const members = useMemo(
        () =>
            (membersQuery.data ?? []).filter(
                (member) =>
                    member.status === "active" &&
                    member.user.id !== currentUserId,
            ),
        [currentUserId, membersQuery.data],
    );

    const filteredMembers = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return members;
        }

        return members.filter((member) =>
            member.user.name.toLowerCase().includes(query),
        );
    }, [members, search]);

    const membersErrorMessage = membersQuery.isError
        ? getMembersErrorMessage(
              membersQuery.error,
              tMembersFeedback,
              "loadFailed",
          )
        : null;

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!selectedMember || isPending) return;

        try {
            const outcome = await createConversation({
                membershipId: selectedMember.id,
                memberUserId: selectedMember.user.id,
            });

            onCreated(outcome.conversationId);
            onClose();
        } catch {
            // Toast feedback is handled by the creation mutation hook.
        }
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !isPending) {
                    onClose();
                }
            }}
        >
            <DialogContent
                size="md"
                showCloseButton={!isPending}
                className="gap-0"
            >
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <DialogHeader>
                        <DialogTitle>
                            {t("messages.newConversationTitle")}
                        </DialogTitle>
                        <DialogDescription>
                            {t("messages.newConversationDescription")}
                        </DialogDescription>
                    </DialogHeader>

                    <DialogBody className="flex flex-col gap-3">
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t("messages.searchMembers")}
                            aria-label={t("messages.searchMembers")}
                            disabled={isPending}
                            startIcon={
                                <Search aria-hidden className="size-4" />
                            }
                        />

                        {membersQuery.isPending ? (
                            <div
                                aria-busy="true"
                                className="flex flex-col gap-2"
                            >
                                {[0, 1, 2].map((item) => (
                                    <div
                                        key={item}
                                        className="h-14 animate-pulse rounded-lg bg-gray-100"
                                    />
                                ))}
                            </div>
                        ) : membersErrorMessage ? (
                            <div
                                role="alert"
                                className="flex flex-col items-start gap-2 rounded-lg bg-[#f7f9fe] p-3 dark:bg-muted/40"
                            >
                                <p className="text-xs leading-5 text-gray-500">
                                    {membersErrorMessage}
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => void membersQuery.refetch()}
                                    isLoading={membersQuery.isFetching}
                                    loadingText={tFeedback("retrying")}
                                >
                                    {tFeedback("retry")}
                                </Button>
                            </div>
                        ) : filteredMembers.length === 0 ? (
                            <p className="rounded-lg bg-[#f7f9fe] p-4 text-center text-xs text-gray-400 dark:bg-muted/40">
                                {members.length === 0
                                    ? t("messages.noActiveMembers")
                                    : t("messages.noMatchingMembers")}
                            </p>
                        ) : (
                            <div
                                role="listbox"
                                aria-label={t("messages.selectMember")}
                                className="flex flex-col gap-1"
                            >
                                {filteredMembers.map((member) => {
                                    const isSelected =
                                        selectedMember?.id === member.id;

                                    return (
                                        <button
                                            key={member.id}
                                            type="button"
                                            role="option"
                                            aria-selected={isSelected}
                                            disabled={isPending}
                                            onClick={() =>
                                                setSelectedMember(member)
                                            }
                                            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-start transition-colors ${
                                                isSelected
                                                    ? "border-primary bg-primary-50"
                                                    : "border-gray-100 hover:bg-gray-50"
                                            }`}
                                        >
                                            <MemberAvatar
                                                avatar={member.user.avatar}
                                                name={member.user.name}
                                                className="size-8 text-xs"
                                                decorative
                                            />
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium text-gray-950">
                                                    {member.user.name}
                                                </span>
                                                <span className="block text-xs text-gray-400">
                                                    {tRoles(member.role)}
                                                </span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </DialogBody>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isPending}
                        >
                            {t("messages.cancel")}
                        </Button>
                        <Button
                            type="submit"
                            variant="gradient"
                            disabled={!selectedMember || isPending}
                            isLoading={isPending}
                            loadingText={t("messages.startingConversation")}
                        >
                            {t("messages.startConversation")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
