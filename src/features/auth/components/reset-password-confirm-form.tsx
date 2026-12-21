"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useRouter } from "@/i18n/navigation";
import { useResetPassword } from "@/features/auth/hooks/use-password-reset";
import { readPasswordResetContext } from "@/features/auth/utils/password-reset-context";

import { resetPasswordConfirmSchema } from "../schemas/reset-password-confirm.schema";

export function ResetPasswordConfirmForm() {
  const t = useTranslations("auth.resetPasswordConfirm");
  const router = useRouter();
  const { resetPassword, isPending, error: requestError } = useResetPassword();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = resetPasswordConfirmSchema.safeParse({
      password,
      confirmPassword,
    });

    if (!result.success) {
      const hasPasswordLengthError = result.error.issues.some(
        (issue) => issue.path[0] === "password",
      );
      setError(
        hasPasswordLengthError
          ? t("passwordTooShort")
          : t("passwordsDontMatch"),
      );
      return;
    }

    const context = readPasswordResetContext();
    if (!context?.code) {
      setError("Your reset code has expired. Request a new code.");
      router.replace("/forgot-password");
      return;
    }

    setError(null);
    await resetPassword({
      code: context.code,
      password: result.data.password,
      passwordConfirmation: result.data.confirmPassword,
    });
  };

  return (
    <main className="flex min-h-full w-full px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <h1 className="mb-4 text-3xl font-bold tracking-tight text-gray-950">
          {t("title")}
        </h1>

        {(error || requestError) && (
          <p role="alert" className="mb-6 text-sm text-destructive">
            {error || requestError}
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <Input
            type="password"
            placeholder={t("newPasswordPlaceholder")}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isPending}
            className="h-11 rounded-lg border border-input bg-background px-3 text-sm text-gray-950 outline-none focus-visible:border-primary-500 focus-visible:ring-2 focus-visible:ring-primary-500/20 dark:border-[#263147] dark:bg-[#1A2233] dark:text-white"
            autoComplete="new-password"
          />

          <Input
            type="password"
            placeholder={t("confirmPasswordPlaceholder")}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            disabled={isPending}
            className="h-11 rounded-lg border border-input bg-background px-3 text-sm text-gray-950 outline-none focus-visible:border-primary-500 focus-visible:ring-2 focus-visible:ring-primary-500/20 dark:border-[#263147] dark:bg-[#1A2233] dark:text-white"
            autoComplete="new-password"
          />

          <Button
            type="submit"
            variant="gradient"
            size="xl"
            className="w-full"
            disabled={isPending}
          >
            {isPending ? "Updating..." : t("resetPassword")}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
          >
            {t("backToLogin")}
          </Link>
        </p>
      </div>
    </main>
  );
}
