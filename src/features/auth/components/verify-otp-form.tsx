"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useVerifyLoginOtp } from "@/features/auth/hooks/use-otp";
import { useResendOtp } from "@/features/auth/hooks/use-resend-otp";

import { authLinkClass, authOtpSlotClass } from "./auth-styles";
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
    <>
      {(validationError || error) && (
        <p role="alert" className="mb-6 text-sm text-destructive">
          {validationError || error}
        </p>
      )}

      <form onSubmit={onSubmit} className="mt-2 space-y-6">
        <div className="space-y-2">
          <label
            htmlFor="verify-otp"
            className="text-xs font-semibold text-[#121214] dark:text-[#E6E9F0]"
          >
            {t("otpVerification")}
          </label>
          <InputOTP
            id="verify-otp"
            maxLength={6}
            value={otpCode}
            onChange={(value) => {
              setOtpCode(value);
              setValidationError(null);
            }}
            disabled={isPending}
            containerClassName="justify-start"
            aria-label={t("otpVerification")}
          >
            <InputOTPGroup className="gap-2">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot key={index} index={index} className={authOtpSlotClass} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <Button
          type="submit"
          variant="gradient"
          size="xl"
          className="h-11 w-full rounded-lg text-sm font-medium"
          disabled={isPending}
        >
          {isPending ? t("verifying") : t("verifyOtp")}
        </Button>

        <p className="text-center text-xs text-[#75767A] dark:text-[#9AA2B4]">
          {t("didntReceiveCode")}{" "}
          <button
            type="button"
            onClick={() => void resend()}
            disabled={isResending || isPending}
            className={authLinkClass}
          >
            {isResending ? t("sending") : t("resendCode")}
          </button>
        </p>
      </form>
    </>
  );
}
