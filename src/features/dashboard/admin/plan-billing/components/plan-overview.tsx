"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";

import { useBilling } from "../hooks/use-billing";
import { useResumeSubscription } from "../hooks/use-billing-mutations";
import type { SupportedLocale } from "../types";
import {
    formatSubscriptionPeriod,
    formatUsageValue,
    getBillingErrorMessage,
    getCardDisplay,
    getPlanDisplayName,
    getSubscriptionMeta,
    getSubscriptionPresentation,
    getUsageAmount,
    getUsageRatio,
    USAGE_METRIC_IDS,
    type SubscriptionTone,
} from "../utils/plan-billing";
import { CancelRenewalDialog } from "./cancel-renewal-dialog";
import { PlanOverviewSkeleton } from "./plan-billing-skeletons";
import { PlansDialog } from "./plans-dialog";

interface PlanOverviewProps {
    organizationId: string;
    locale: SupportedLocale;
}

const STATUS_PILL_CLASS: Record<SubscriptionTone, string> = {
    trial: "bg-sky-400/15 text-sky-100",
    active: "bg-emerald-400/15 text-emerald-100",
    warning: "bg-amber-300/20 text-amber-100",
    danger: "bg-red-400/20 text-red-100",
    neutral: "bg-white/10 text-white/75",
};

const STATUS_DOT_CLASS: Record<SubscriptionTone, string> = {
    trial: "bg-sky-300",
    active: "bg-emerald-300",
    warning: "bg-amber-200",
    danger: "bg-red-300",
    neutral: "bg-white/60",
};

/**
 * "Usage this month" metrics card (Figma 360:18634) beside the dark
 * "Current plan" card (Figma 360:18668). Both are backed by
 * GET /orgs/{organization}/billing; every value and state label comes from
 * that response with no fallback numbers.
 */
export function PlanOverview({ organizationId, locale }: PlanOverviewProps) {
    const t = useTranslations("dashboardAdminPlanBilling");
    const tFeedback = useTranslations("dashboardAdminPlanBilling.feedback");

    const {
        data,
        error,
        isError,
        isFetching,
        isPending,
        refetch,
    } = useBilling(organizationId);
    const resume = useResumeSubscription(organizationId);

    const [plansOpen, setPlansOpen] = useState(false);
    const [cancelOpen, setCancelOpen] = useState(false);

    const errorMessage = isError
        ? getBillingErrorMessage(error, tFeedback, "loadFailed")
        : null;

    if (isPending && !data) {
        return <PlanOverviewSkeleton label={tFeedback("loading")} />;
    }

    if (!data) {
        return (
            <DashboardErrorState
                title={tFeedback("loadErrorTitle")}
                message={errorMessage ?? tFeedback("loadFailed")}
                retryLabel={tFeedback("retry")}
                retryingLabel={tFeedback("retrying")}
                isRetrying={isFetching}
                onRetry={() => {
                    void refetch();
                }}
            />
        );
    }

    const subscription = data.subscription;
    const presentation = subscription
        ? getSubscriptionPresentation(subscription, {
              locale,
              currency: data.currency,
              t,
          })
        : null;
    const planName = subscription
        ? getPlanDisplayName(subscription.plan, t, subscription.planName)
        : t("plan.noSubscription");
    const planDetail =
        presentation?.detail ?? t("plan.noSubscriptionDetail");
    const subscriptionMeta = subscription
        ? getSubscriptionMeta(subscription, {
              locale,
              currency: data.currency,
              t,
          })
        : "";
    const periodRange = subscription
        ? formatSubscriptionPeriod(subscription, locale)
        : null;
    const cardDisplay = subscription
        ? getCardDisplay(subscription.card, t)
        : null;
    const paymentsAvailable = data.paymentsEnabled === true;

    const handleResume = async () => {
        try {
            await resume.resumeSubscription();
        } catch {
            // Toast feedback is handled by the mutation hook.
        }
    };

    return (
        <div aria-busy={isFetching} className="flex flex-col gap-4">
            {errorMessage && data ? (
                <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-error-500/30 bg-error-500/10 px-4 py-3"
                >
                    <p className="font-inter text-14 leading-5 text-error-500">
                        {errorMessage}
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            void refetch();
                        }}
                        isLoading={isFetching}
                        loadingText={tFeedback("retrying")}
                    >
                        <RefreshCw aria-hidden className="size-4" />
                        {tFeedback("retry")}
                    </Button>
                </div>
            ) : null}

            <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                <section className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-3xl border border-[#C3C6CA] bg-white p-5 dark:border-border dark:bg-card">
                    <h2 className="font-inter text-16 font-semibold leading-5.5 text-gray-950">
                        {t("usage.title")}
                    </h2>

                    {USAGE_METRIC_IDS.map((metricId) => {
                        const amount = getUsageAmount(data.usage, metricId);
                        const ratio = getUsageRatio(amount);
                        const finiteLimit = amount.limit !== null;
                        const label = t(`usage.metrics.${metricId}`);

                        return (
                            <div
                                key={metricId}
                                className="flex flex-col gap-1.5 pb-1.5"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <span className="font-inter text-14 leading-5 text-gray-950">
                                        {label}
                                    </span>
                                    <span
                                        dir="auto"
                                        className="font-inter text-14 leading-5 text-gray-300"
                                    >
                                        {formatUsageValue(
                                            metricId,
                                            amount,
                                            locale,
                                            t("usage.unlimited"),
                                        )}
                                    </span>
                                </div>

                                <div
                                    role={finiteLimit ? "progressbar" : undefined}
                                    aria-label={
                                        finiteLimit ? label : undefined
                                    }
                                    aria-valuemin={finiteLimit ? 0 : undefined}
                                    aria-valuemax={
                                        finiteLimit
                                            ? (amount.limit ?? undefined)
                                            : undefined
                                    }
                                    aria-valuenow={
                                        finiteLimit && amount.used !== null
                                            ? amount.used
                                            : undefined
                                    }
                                    className="h-1.5 w-full overflow-hidden rounded-full bg-[#C3C6CA]"
                                >
                                    <div
                                        className="h-full rounded-full bg-dashboard-plan-progress"
                                        style={{
                                            width: `${ratio * 100}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </section>

                <section className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-3xl bg-dashboard-plan-card p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-inter text-14 leading-5 text-white opacity-75">
                            {t("plan.label")}
                        </p>
                        {presentation ? (
                            <span
                                className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 font-inter text-12 leading-4 ${STATUS_PILL_CLASS[presentation.tone]}`}
                            >
                                <span
                                    aria-hidden
                                    className={`size-1.5 shrink-0 rounded-full ${STATUS_DOT_CLASS[presentation.tone]}`}
                                />
                                {presentation.label}
                            </span>
                        ) : null}
                    </div>

                    <p className="font-inter text-24 font-bold leading-[30px] text-white">
                        {planName}
                    </p>
                    <p className="font-inter text-14 leading-5 text-white opacity-80">
                        {planDetail}
                    </p>

                    {subscription ? (
                        <div className="flex flex-col gap-1 font-inter text-13 leading-5 text-white opacity-75">
                            {subscriptionMeta ? (
                                <p>{subscriptionMeta}</p>
                            ) : null}
                            {periodRange ? (
                                <p className="opacity-80">
                                    {t("plan.detail.period", {
                                        range: periodRange,
                                    })}
                                </p>
                            ) : null}
                        </div>
                    ) : null}

                    {subscription ? (
                        <div className="rounded-xl bg-white/10 px-3 py-2.5">
                            <p className="font-inter text-12 leading-4 text-white opacity-65">
                                {t("plan.paymentMethod.label")}
                            </p>
                            <p className="mt-0.5 font-inter text-14 leading-5 text-white">
                                {cardDisplay ? (
                                    <span dir="ltr" className="inline-block">
                                        {cardDisplay}
                                    </span>
                                ) : (
                                    t("plan.paymentMethod.none")
                                )}
                            </p>
                            <p className="mt-1 font-inter text-12 leading-4 text-white opacity-50">
                                {t("plan.paymentMethod.readOnlyNote")}
                            </p>
                        </div>
                    ) : null}

                    {!paymentsAvailable ? (
                        <p
                            role="status"
                            className="rounded-xl border border-amber-300/30 bg-amber-300/10 px-3 py-2 font-inter text-12 leading-4 text-amber-100"
                        >
                            {t("plan.paymentsDisabled")}
                        </p>
                    ) : null}

                    <div className="flex flex-wrap gap-2 pt-3">
                        <Button
                            type="button"
                            variant="gradient"
                            onClick={() => setPlansOpen(true)}
                            className="h-10 rounded-lg px-4 font-pjs text-14 font-semibold"
                        >
                            {!paymentsAvailable
                                ? t("plan.comparePlans")
                                : subscription
                                  ? t("plan.changePlan")
                                  : t("plan.choosePlan")}
                        </Button>

                        {presentation?.canCancel ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCancelOpen(true)}
                                className="h-10 rounded-lg border-white/30 bg-white/10 px-4 font-pjs text-14 font-semibold text-white hover:bg-white/20 hover:text-white"
                            >
                                {t("plan.cancelAction")}
                            </Button>
                        ) : null}

                        {presentation?.canResume ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => void handleResume()}
                                isLoading={resume.isPending}
                                loadingText={t("plan.resuming")}
                                disabled={resume.isPending}
                                className="h-10 rounded-lg border-white/30 bg-white/10 px-4 font-pjs text-14 font-semibold text-white hover:bg-white/20 hover:text-white"
                            >
                                {t("plan.resumeAction")}
                            </Button>
                        ) : null}
                    </div>
                </section>
            </div>

            {plansOpen ? (
                <PlansDialog
                    organizationId={organizationId}
                    locale={locale}
                    billing={data}
                    onClose={() => setPlansOpen(false)}
                />
            ) : null}

            {cancelOpen ? (
                <CancelRenewalDialog
                    organizationId={organizationId}
                    onClose={() => setCancelOpen(false)}
                />
            ) : null}
        </div>
    );
}
