"use client";

import { useState } from "react";

interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  initials: string;
  className?: string;
  textClassName?: string;
  imageClassName?: string;
}

export function UserAvatar({
  name,
  avatarUrl,
  initials,
  className,
  textClassName,
  imageClassName,
}: UserAvatarProps) {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(avatarUrl) && !hasError;

  return (
    <span
      aria-hidden
      className={[
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full",
        className ?? "h-9 w-9 bg-primary-100",
        !showImage ? (textClassName ?? "text-primary-500") : "",
      ].join(" ")}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- avatar URLs may be external or relative backend media paths.
        <img
          src={avatarUrl ?? undefined}
          alt={name}
          className={["h-full w-full object-cover", imageClassName].filter(Boolean).join(" ")}
          onError={() => setHasError(true)}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span className={["text-13 font-bold", textClassName ?? "text-primary-500"].join(" ")}>
          {initials}
        </span>
      )}
    </span>
  );
}
