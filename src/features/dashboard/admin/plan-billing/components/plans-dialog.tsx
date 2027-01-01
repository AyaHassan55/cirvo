"use client";

import { useState } from "react";
import { Check, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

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
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { SegmentedTabs } from "@/features/dashboard/shared/components/segmented-tabs";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";
import { cn } from "@/lib/utils";

import { useCheckoutPlan } from "../hooks/use-billing-mutations";
import { useAvailablePlans } from "../hooks/use-plans";
import type {
    BillingInterval,
    BillingSummary,
    CheckoutPlanKey,
    PlanLimits,
    PublicPlan,
    SupportedLocale,
} from "../types";
import {
    buildBillingCheckoutReturnPath,
    createCheckoutRef,
    formatCurrency,
    getBillingErrorMessage,
    getPlanLimitDisplay,
    getPlanPrice,
    getSafeCheckoutUrl,
    isCheckoutPlanKey,
    normalizeBillingInterval,
    parseCheckoutSeats,
    rememberCheckoutInvoice,
} from "../utils/plan-billing";

interface PlansDialogProps {
    organizationId: string;
    locale: SupportedLocale;
    billing: BillingSummary;
    onClose: () => void;
}

const LIMIT_KEYS: readonly (keyof PlanLimits)[] = [
    "seats",
    "workspaces",
    "rooms",
    "storageGb",
    "guestMinutes",
];

/**
 * Plan picker and checkout starter. Plan details come from GET /plans
 * (customer pricing endpoint, never /platform/plans) and checkout always
 * redirects to the provider URL returned by the backend.
 */
export function PlansDialog({
    organizationId,
    locale,
    billing,
    onClose,
}: PlansDialogProps) {
    const t = useTranslations("dashboardAdminPlanBilling");
    const tFeedback = useTranslations("dashboardAdminPlanBilling.feedback");

    const plansQuery = useAvailablePlans(locale, true);
    const checkout = useCheckoutPlan(organizationId);

    const currency = plansQuery.data?.currency ?? billing.currency;
    const yearlyMonths =
        plansQuery.data?.yearlyMonths ?? billing.yearlyMonths;
    const trialDays = plansQuery.data?.trialDays ?? null;
    const paymentsAvailable = billing.paymentsEnabled === true;
    const currentPlanKey = billing.subscription?.plan?.trim().toLowerCase() ?? null;

    const [interval, setIntervalValue] = useState<BillingInterval>(
        normalizeBillingInterval(billing.subscription?.interval) ?? "month",
    );
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const [seatsInput, setSeatsInput] = useState<string>(() => {
        const seats = billing.subscription?.seats;
        if (
            typeof seats === "number" &&
            Number.isInteger(seats) &&
            seats >= 1 &&
            seats <= 100_000
        ) {
            return String(seats);
        }
        return "1";
    });
    const [isRedirecting, setIsRedirecting] = useState(false);

    const plans = plansQuery.data?.plans ?? [];
    const selectedPlan =
        plans.find(
            (plan) => plan.key.toLowerCase() === selectedKey,
        ) ?? null;
    const parsedSeats = parseCheckoutSeats(seatsInput);
    const price = selectedPlan ? getPlanPrice(selectedPlan, interval) : null;
    const total =
        price !== null && parsedSeats !== null ? price * parsedSeats : null;

    const isBusy = checkout.isPending || isRedirecting;
    const isSelectedCheckoutable = Boolean(
        selectedPlan &&
            isCheckoutPlanKey(selectedPlan.key) &&
            !selectedPlan.free,
    );
    const canCheckout =
        isSelectedCheckoutable &&
        paymentsAvailable &&
        parsedSeats !== null &&
        !isBusy;

    const hasUnbillablePaidPlan = plans.some(
        (plan) => !plan.free && !isCheckoutPlanKey(plan.key),
    );

    const handleClose = () => {
        if (!isBusy) onClose();
    };

    const handleSelectPlan = (plan: PublicPlan) => {
        if (isBusy) return;
        if (!isCheckoutPlanKey(plan.key) || plan.free) return;
        setSelectedKey(plan.key.toLowerCase());
    };

    const handleCheckout = async () => {
        if (!selectedPlan || !canCheckout || parsedSeats === null) return;

        const checkoutRef = createCheckoutRef();
        const returnPath = buildBillingCheckoutReturnPath(locale, checkoutRef);
        setIsRedirecting(true);

        try {
            const result = await checkout.startCheckout({
                plan: selectedPlan.key.toLowerCase() as CheckoutPlanKey,
                interval,
                seats: parsedSeats,
                returnPath,
            });
            const checkoutUrl = getSafeCheckoutUrl(result.checkoutUrl);
            if (!checkoutUrl) {
                toast.error(tFeedback("checkoutInvalid"));
                setIsRedirecting(false);
                return;
            }
            rememberCheckoutInvoice(checkoutRef, result.invoice.id);
            // Only redirect to the provider URL returned by the backend.
            window.location.assign(checkoutUrl);
        } catch {
            setIsRedirecting(false);
        }
    };

    const errorMessage =
        plansQuery.isError
            ? getBillingErrorMessage(
                  plansQuery.error,
                  tFeedback,
                  "plansFailed",
              )
            : null;

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) handleClose();
            }}
        >
            <DialogContent size="xl">
                <DialogHeader>
                    <DialogTitle>{t("plans.title")}</DialogTitle>
                    <DialogDescription>{t("plans.subtitle")}</DialogDescription>
                </DialogHeader>

                <DialogBody className="flex flex-col gap-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <SegmentedTabs<BillingInterval>
                            options={[
                                {
                                    value: "month",
                                    label: t("plans.interval.month"),
                                    disabled: isBusy,
                                },
                                {
                                    value: "year",
                                    label: t("plans.interval.year"),
                                    disabled: isBusy,
                                },
                            ]}
                            value={interval}
                            onValueChange={(value) => {
                                if (!isBusy) setIntervalValue(value);
                            }}
                            ariaLabel={t("plans.intervalLabel")}
                        />
                        {interval === "year" && yearlyMonths !== null ? (
                            <p className="font-inter text-12 leading-4 text-gray-400">
                                {t("plans.yearlyNote", { months: yearlyMonths })}
                            </p>
                        ) : null}
                    </div>

                    {!paymentsAvailable ? (
                        <div
                            role="status"
                            className="rounded-xl border border-warning-500/30 bg-warning-500/10 px-4 py-3 font-inter text-13 leading-5 text-gray-950"
                        >
                            {t("plan.paymentsDisabled")}
                        </div>
                    ) : null}

                    {hasUnbillablePaidPlan ? (
                        <p className="font-inter text-12 leading-4 text-gray-400">
                            {t("plans.billableNotice")}
                        </p>
                    ) : null}

                    {errorMessage && plansQuery.data ? (
                        <div
                            role="alert"
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error-500/30 bg-error-500/10 px-4 py-3"
                        >
                            <p className="font-inter text-13 leading-5 text-error-500">
                                {errorMessage}
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => void plansQuery.refetch()}
                                isLoading={plansQuery.isFetching}
                                loadingText={tFeedback("retrying")}
                            >
                                <RefreshCw aria-hidden className="size-4" />
                                {tFeedback("retry")}
                            </Button>
                        </div>
                    ) : null}

                    {plansQuery.isPending && !plansQuery.data ? (
                        <div
                            role="status"
                            aria-live="polite"
                            aria-label={t("plans.loading")}
                            className="grid grid-cols-1 gap-4 md:grid-cols-2"
                        >
                            {Array.from({ length: 2 }, (_, index) => (
                                <div
                                    key={index}
                                    aria-hidden
                                    className="flex flex-col gap-3 rounded-2xl border border-dashboard-members-border bg-card p-4"
                                >
                                    <Skeleton className="h-6 w-32" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-8 w-28" />
                                    <Skeleton className="h-4 w-4/5" />
                                    <Skeleton className="h-4 w-3/5" />
                                    <Skeleton className="mt-3 h-10 w-full" />
                                </div>
                            ))}
                        </div>
                    ) : errorMessage && !plansQuery.data ? (
                        <DashboardErrorState
                            title={tFeedback("plansLoadErrorTitle")}
                            message={errorMessage}
                            retryLabel={tFeedback("retry")}
                            retryingLabel={tFeedback("retrying")}
                            isRetrying={plansQuery.isFetching}
                            onRetry={() => {
                                void plansQuery.refetch();
                            }}
                        />
                    ) : plans.length === 0 ? (
                        <div
                            role="status"
                            className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border border-dashboard-members-border bg-muted/30 px-4 py-8 text-center"
                        >
                            <p className="font-inter text-16 font-semibold leading-5.5 text-gray-950">
                                {t("plans.emptyTitle")}
                            </p>
                            <p className="max-w-md font-inter text-14 leading-5 text-gray-400">
                                {t("plans.emptyDescription")}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {plans.map((plan) => {
                                const normalizedKey = plan.key.toLowerCase();
                                const isCurrent = currentPlanKey === normalizedKey;
                                const isSelectable =
                                    isCheckoutPlanKey(plan.key) && !plan.free;
                                const isSelected =
                                    selectedKey === normalizedKey;
                                const planPrice = getPlanPrice(plan, interval);
                                const priceLabel = plan.free
                                    ? t("plans.free")
                                    : planPrice !== null
                                      ? formatCurrency(planPrice, currency, locale)
                                      : t("plans.priceUnavailable");
                                const limitLabels = LIMIT_KEYS.map((key) =>
                                    getPlanLimitDisplay(plan.limits, key, t, locale),
                                ).filter(
                                    (label): label is string => Boolean(label),
                                );
                                const benefitList = Array.from(
                                    new Set([...plan.highlights, ...plan.features]),
                                );

                                return (
                                    <article
                                        key={plan.key}
                                        className={cn(
                                            "flex min-w-0 flex-col gap-3 rounded-2xl border bg-card p-4 transition-colors",
                                            isSelected
                                                ? "border-primary-500 ring-2 ring-primary-500/20"
                                                : "border-dashboard-members-border",
                                        )}
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                                                <h3 className="font-inter text-18 font-semibold leading-6 text-gray-950">
                                                    {plan.name}
                                                </h3>
                                                {isCurrent ? (
                                                    <span className="rounded-full bg-dashboard-members-segment px-2.5 py-1 font-inter text-12 leading-4 text-gray-950">
                                                        {t("plans.currentPlan")}
                                                    </span>
                                                ) : null}
                                            </div>
                                            {plan.badge ? (
                                                <span className="rounded-full bg-primary-500 px-2.5 py-1 font-inter text-12 leading-4 text-white">
                                                    {plan.badge}
                                                </span>
                                            ) : null}
                                        </div>

                                        {plan.blurb ? (
                                            <p className="font-inter text-14 leading-5 text-gray-400">
                                                {plan.blurb}
                                            </p>
                                        ) : null}

                                        <div className="flex flex-wrap items-baseline gap-1.5">
                                            <span className="font-inter text-24 font-bold leading-7 text-gray-950">
                                                {priceLabel}
                                            </span>
                                            {!plan.free && planPrice !== null ? (
                                                <span className="font-inter text-12 leading-4 text-gray-400">
                                                    {t("plans.perSeat", {
                                                        interval: t(
                                                            `plans.interval.${interval}`,
                                                        ),
                                                    })}
                                                </span>
                                            ) : null}
                                        </div>

                                        {plan.trial && trialDays !== null ? (
                                            <p className="font-inter text-12 leading-4 text-gray-400">
                                                {t("plans.trialNote", {
                                                    days: trialDays,
                                                })}
                                            </p>
                                        ) : null}

                                        {limitLabels.length > 0 ? (
                                            <ul className="flex flex-col gap-1.5">
                                                {limitLabels.map((label) => (
                                                    <li
                                                        key={label}
                                                        className="flex items-start gap-2 font-inter text-13 leading-5 text-gray-950"
                                                    >
                                                        <Check
                                                            aria-hidden
                                                            className="mt-0.5 size-4 shrink-0 text-primary-500"
                                                        />
                                                        {label}
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : null}

                                        {benefitList.length > 0 ? (
                                            <div className="border-t border-dashboard-members-border pt-3">
                                                <p className="mb-1.5 font-inter text-12 font-medium leading-4 text-gray-400">
                                                    {t("plans.featuresLabel")}
                                                </p>
                                                <ul className="flex flex-col gap-1.5">
                                                    {benefitList.map((benefit) => (
                                                        <li
                                                            key={benefit}
                                                            className="flex items-start gap-2 font-inter text-13 leading-5 text-gray-950"
                                                        >
                                                            <Check
                                                                aria-hidden
                                                                className="mt-0.5 size-4 shrink-0 text-dashboard-members-active"
                                                            />
                                                            {benefit}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ) : null}

                                        <div className="mt-auto pt-2">
                                            {plan.free ? (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    disabled
                                                    className="w-full"
                                                >
                                                    {t("plans.freeIncluded")}
                                                </Button>
                                            ) : !isSelectable ? (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    disabled
                                                    className="w-full"
                                                >
                                                    {t("plans.unavailable")}
                                                </Button>
                                            ) : (
                                                <Button
                                                    type="button"
                                                    variant={
                                                        isSelected
                                                            ? "default"
                                                            : "outline"
                                                    }
                                                    aria-pressed={isSelected}
                                                    disabled={isBusy}
                                                    onClick={() =>
                                                        handleSelectPlan(plan)
                                                    }
                                                    className="w-full"
                                                >
                                                    {isSelected
                                                        ? t("plans.selectedPlan")
                                                        : isCurrent
                                                          ? t("plans.managePlan")
                                                          : t(
                                                                "plans.choosePlan",
                                                                {
                                                                    plan: plan.name,
                                                                },
                                                            )}
                                                </Button>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {selectedPlan && isSelectedCheckoutable ? (
                        <div className="flex flex-col gap-4 rounded-2xl border border-dashboard-members-border bg-muted/30 p-4 sm:flex-row sm:items-end sm:justify-between">
                            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                <label
                                    htmlFor="plan-checkout-seats"
                                    className="font-inter text-13 font-medium leading-5 text-gray-950"
                                >
                                    {t("plans.seatsLabel")}
                                </label>
                                <Input
                                    id="plan-checkout-seats"
                                    type="number"
                                    inputMode="numeric"
                                    min={1}
                                    max={100_000}
                                    step={1}
                                    value={seatsInput}
                                    disabled={isBusy}
                                    aria-invalid={
                                        parsedSeats === null || undefined
                                    }
                                    aria-describedby="plan-checkout-seats-help"
                                    onChange={(event) =>
                                        setSeatsInput(event.target.value)
                                    }
                                    className="max-w-[180px]"
                                />
                                <p
                                    id="plan-checkout-seats-help"
                                    className={cn(
                                        "font-inter text-12 leading-4",
                                        parsedSeats === null
                                            ? "text-error-500"
                                            : "text-gray-400",
                                    )}
                                >
                                    {parsedSeats === null
                                        ? t("plans.seatsInvalid")
                                        : t("plans.seatsHint")}
                                </p>
                            </div>

                            <div className="flex flex-col gap-1 sm:items-end">
                                <p className="font-inter text-12 leading-4 text-gray-400">
                                    {t("plans.selectedPlan")}:{" "}
                                    <span className="font-medium text-gray-950">
                                        {selectedPlan.name}
                                    </span>
                                </p>
                                <p className="font-inter text-14 font-semibold leading-5 text-gray-950">
                                    {parsedSeats === null
                                        ? "—"
                                        : total !== null
                                          ? t("plans.estimatedTotal", {
                                                total: formatCurrency(
                                                    total,
                                                    currency,
                                                    locale,
                                                ),
                                                interval: t(
                                                    `plans.interval.${interval}`,
                                                ),
                                            })
                                          : t("plans.priceUnavailable")}
                                </p>
                            </div>
                        </div>
                    ) : null}
                </DialogBody>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                        disabled={isBusy}
                    >
                        {t("plans.close")}
                    </Button>
                    {selectedPlan && isSelectedCheckoutable ? (
                        <Button
                            type="button"
                            variant="gradient"
                            onClick={() => void handleCheckout()}
                            disabled={!canCheckout}
                            isLoading={isBusy}
                            loadingText={t("plans.checkoutPending")}
                            className="font-pjs text-14 font-semibold"
                        >
                            {t("plans.checkoutAction")}
                        </Button>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
