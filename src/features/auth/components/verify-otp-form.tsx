"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Link } from "@/i18n/navigation";
import { useVerifyLoginOtp } from "@/features/auth/hooks/use-otp";
import { useResendOtp } from "@/features/auth/hooks/use-resend-otp";

import { verifyOtpSchema } from "../schemas/verify-otp.schema";

export function VerifyOtpForm() {
  const t = useTranslations("auth.verifyOtp");
  const { verifyOtp, isPending, error } = useVerifyLoginOtp();
  const { resend, isPending: isResending } = useResendOtp();

  const [otpCode, setOtpCode] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const result = verifyOtpSchema.safeParse({ otpCode });
    if (!result.success) {
      setValidationError(t("otpLengthError"));
      return;
    }

    await verifyOtp(result.data.otpCode);
  };

  return (
    <main className="flex min-h-full w-full px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <h1 className="mb-4 text-3xl font-bold tracking-tight text-gray-950">
          {t("title")}
        </h1>

        {(validationError || error) && (
          <p className="mb-6 text-sm text-destructive">
            {validationError || error}
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <InputOTP
            maxLength={6}
            value={otpCode}
            onChange={(value) => {
              setOtpCode(value);
              setValidationError(null);
            }}
            disabled={isPending}
            containerClassName="justify-center"
            className="w-full max-w-md"
            slots={6}
            aria-label={t("otpVerification")}
          >
            <InputOTPGroup className="gap-2">
              {[0, 1, 2, 3, 4, 5].map((index) => (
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
            disabled={isPending}
          >
            {isPending ? "Verifying..." : t("verifyOtp")}
          </Button>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            {t("didntReceiveCode")}
            <button
              type="button"
              onClick={() => void resend()}
              disabled={isResending || isPending}
              className="font-medium text-primary hover:underline"
            >
              {isResending ? "Sending..." : t("resendCode")}
            </button>
          </p>

          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-sm font-medium text-primary hover:underline"
            >
              {t("backToLogin")}
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
