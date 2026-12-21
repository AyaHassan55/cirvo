"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Link, useRouter } from "@/i18n/navigation";
import { useSendPasswordResetCode } from "@/features/auth/hooks/use-password-reset";
import {
  readPasswordResetContext,
  savePasswordResetContext,
  type PasswordResetContext,
} from "@/features/auth/utils/password-reset-context";
import { resetPasswordOtpSchema } from "@/features/auth/schemas/reset-password.schema";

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
      setError("Your reset session has expired. Request a new code.");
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
      <div className="mx-auto w-full max-w-md">
        <h1 className="mb-4 text-3xl font-bold tracking-tight text-gray-950">
          {t("title")}
        </h1>

        {visibleError && (
          <p role="alert" className="mb-6 text-sm text-destructive">
            {visibleError}
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <InputOTP
            maxLength={4}
            value={otpCode}
            onChange={(value) => {
              setOtpCode(value);
              setError(null);
            }}
            disabled={!context || isPending || isResending}
            containerClassName="justify-center"
            aria-label={t("otpVerification")}
          >
            <InputOTPGroup className="gap-2">
              {[0, 1, 2, 3].map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  size={48}
                  className="size-10 rounded-lg border border-input text-2xl font-semibold text-gray-950 data-[active=true]:border-primary data-[active=true]:ring-2 data-[active=true]:ring-primary/20"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>

          <Button
            type="submit"
            variant="gradient"
            size="xl"
            className="w-full"
            disabled={!context || isPending || isResending}
          >
            {t("resetPassword")}
          </Button>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            {t("didntReceiveCode")}{" "}
            {resendCountdown > 0 ? (
              <span>{`Resend in ${resendCountdown}s`}</span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={!context || isPending || isResending}
                className="font-medium text-primary hover:underline disabled:opacity-50"
              >
                {isResending ? "Sending..." : t("resendCode")}
              </button>
            )}
          </p>

          <div className="mt-6 text-center">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-primary hover:underline"
            >
              {t("requestNewCode")}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
