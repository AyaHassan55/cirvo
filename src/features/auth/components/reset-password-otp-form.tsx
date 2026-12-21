"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useRouter } from "@/i18n/navigation";
import { useSendPasswordResetCode } from "@/features/auth/hooks/use-password-reset";
import {
  readPasswordResetContext,
  savePasswordResetContext,
  type PasswordResetContext,
} from "@/features/auth/utils/password-reset-context";
import { resetPasswordOtpSchema } from "@/features/auth/schemas/reset-password.schema";
import { authLinkClass, authOtpSlotClass } from "./auth-styles";

export function ResetPasswordOtpForm() {
  const t = useTranslations("auth.resetPasswordOtp");
  const router = useRouter();
  const [context, setContext] = useState<PasswordResetContext | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  const {
    isPending,
    isError,
    error: resendError,
    resendCode,
  } = useSendPasswordResetCode();

  useEffect(() => {
    const savedContext = readPasswordResetContext();
    if (!savedContext) {
      router.replace("/forgot-password");
      return;
    }

    setContext(savedContext);
  }, [router]);

  useEffect(() => {
    if (resendCountdown <= 0) return;

    const timer = window.setTimeout(
      () => setResendCountdown((current) => current - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [resendCountdown]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = resetPasswordOtpSchema.safeParse({ otp: otpCode });

    if (!result.success) {
      setError(t("otpLengthError"));
      return;
    }

    if (!context) {
      setError(t("resetSessionExpired"));
      return;
    }

    savePasswordResetContext({ ...context, code: result.data.otp });
    router.push("/reset-password-confirm");
  };

  const handleResend = async () => {
    if (!context || resendCountdown > 0 || isResending) return;

    setIsResending(true);
    const sent = await resendCode({
      phone: context.phone,
      country: context.country,
    });
    setIsResending(false);

    if (sent) {
      setOtpCode("");
      setResendCountdown(60);
    }
  };

  const visibleError = error || (isError ? resendError : null);

  return (
    <div className="w-full">
      {visibleError && (
        <p role="alert" className="mb-6 text-sm text-destructive">
          {visibleError}
        </p>
      )}

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="space-y-2">
          <label
            htmlFor="reset-otp"
            className="text-xs font-semibold text-[#121214] dark:text-[#E6E9F0]"
          >
            {t("otpVerification")}
          </label>
          <InputOTP
            id="reset-otp"
            maxLength={4}
            value={otpCode}
            onChange={(value) => {
              setOtpCode(value);
              setError(null);
            }}
            disabled={!context || isPending || isResending}
            containerClassName="justify-start"
            aria-label={t("otpVerification")}
          >
            <InputOTPGroup className="gap-2">
              {[0, 1, 2, 3].map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className={authOtpSlotClass}
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <Button
          type="submit"
          variant="gradient"
          size="xl"
          className="h-11 w-full rounded-lg text-sm font-medium"
          disabled={!context || isPending || isResending}
        >
          {t("resetPassword")}
        </Button>

        <p className="text-center text-xs text-[#75767A] dark:text-[#9AA2B4]">
          {t("didntReceiveCode")}{" "}
          {resendCountdown > 0 ? (
            <span>{t("resendCountdown", { seconds: resendCountdown })}</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={!context || isPending || isResending}
              className={`${authLinkClass} disabled:opacity-50`}
            >
              {isResending ? t("sending") : t("resendCode")}
            </button>
          )}
        </p>
      </form>
    </div>
  );
}
