"use client";

import { LogOut, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { useLogout } from "@/features/auth/hooks/use-logout";

type LogoutButtonProps =
  | {
      variant: "icon";
      className?: string;
      label?: string;
      onBeforeLogout?: () => void;
    }
  | {
      variant: "menu";
      className?: string;
      label?: string;
      onBeforeLogout?: () => void;
    };

export function LogoutButton({
  variant,
  className,
  label,
  onBeforeLogout,
}: LogoutButtonProps) {
  const t = useTranslations("dashboard");
  const { logout, isPending } = useLogout();
  const text = label ?? t("profile.signOut");

  const handleClick = async () => {
    if (isPending) return;
    onBeforeLogout?.();
    await logout();
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        aria-label={text}
        onClick={handleClick}
        disabled={isPending}
        className={
          className ??
          "grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-gray-300 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-60"
        }
      >
        {isPending ? (
          <Loader2 aria-hidden className="h-5 w-5 animate-spin" />
        ) : (
          <LogOut aria-hidden className="h-6 w-6" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      role="menuitem"
      onClick={handleClick}
      disabled={isPending}
      className={
        className ??
        "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-14 leading-5 text-gray-950 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
      }
    >
      {isPending ? (
        <Loader2 aria-hidden className="h-4 w-4 animate-spin text-gray-400" />
      ) : (
        <LogOut aria-hidden className="h-4 w-4 text-gray-400" />
      )}
      {text}
    </button>
  );
}
