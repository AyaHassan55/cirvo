"use client";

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

import { useCancelSubscription } from "../hooks/use-billing-mutations";

interface CancelRenewalDialogProps {
    organizationId: string;
    onClose: () => void;
}

/**
 * Confirmation for POST /orgs/{organization}/billing/cancel. The backend keeps
 * the plan active until the end of the paid period, so the copy explains that
 * and the action stays reversible until then.
 */
export function CancelRenewalDialog({
    organizationId,
    onClose,
}: CancelRenewalDialogProps) {
    const t = useTranslations("dashboardAdminPlanBilling.plan");
    const { cancelSubscription, isPending } = useCancelSubscription(
        organizationId,
    );

    const handleConfirm = async () => {
        try {
            await cancelSubscription();
            onClose();
        } catch {
            // Toast feedback is handled by the mutation hook.
        }
    };

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !isPending) onClose();
            }}
        >
            <DialogContent size="sm">
                <DialogHeader>
                    <DialogTitle>{t("cancelDialog.title")}</DialogTitle>
                    <DialogDescription>
                        {t("cancelDialog.description")}
                    </DialogDescription>
                </DialogHeader>
                <DialogBody className="hidden" />
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={isPending}
                    >
                        {t("cancelDialog.back")}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={() => void handleConfirm()}
                        isLoading={isPending}
                        loadingText={t("cancelDialog.pending")}
                    >
                        {t("cancelDialog.confirm")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
