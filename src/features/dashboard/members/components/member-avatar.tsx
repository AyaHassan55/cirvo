"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

import type { MemberAvatar as MemberAvatarData } from "../types";
import {
    getMemberInitials,
    getSafeAvatarColor,
    getValidAvatarFaceUrl,
    normalizeHairStyle,
} from "../utils/members";

const FALLBACK_BACKGROUND = "#E5E7EB";
const FALLBACK_SKIN = "#D1D5DB";
const FALLBACK_HAIR = "#4B5563";
const FALLBACK_EYE = "#1F2937";

interface MemberAvatarProps {
    avatar: MemberAvatarData | null;
    name: string;
    className?: string;
    /** Hide the avatar from assistive tech when the name is rendered next to it. */
    decorative?: boolean;
}

interface GeneratedAvatarProps {
    avatar: MemberAvatarData;
    label?: string;
    decorative: boolean;
}

function GeneratedAvatar({
    avatar,
    label,
    decorative,
}: GeneratedAvatarProps) {
    const background = getSafeAvatarColor(
        avatar.color,
        FALLBACK_BACKGROUND,
    );
    const skin = getSafeAvatarColor(avatar.skin, FALLBACK_SKIN);
    const hairColor = getSafeAvatarColor(
        avatar.hair_color,
        FALLBACK_HAIR,
    );
    const hairStyle = normalizeHairStyle(avatar.hair);

    return (
        <svg
            viewBox="0 0 40 40"
            className="size-full"
            role={decorative ? undefined : "img"}
            aria-label={decorative ? undefined : label}
            aria-hidden={decorative ? true : undefined}
            focusable="false"
        >
            <circle cx="20" cy="20" r="20" fill={background} />

            {/* Shoulders */}
            <path
                d="M6.5 39.5c1.4-6.4 6.7-10 13.5-10s12.1 3.6 13.5 10"
                fill="#FFFFFF"
                fillOpacity="0.32"
            />

            {/* Neck */}
            <rect x="16.5" y="24" width="7" height="7" rx="3" fill={skin} />

            {/* Head */}
            <circle cx="20" cy="19" r="8.5" fill={skin} />

            {/* Hair */}
            {hairStyle === "curly" && (
                <g fill={hairColor}>
                    <circle cx="12.5" cy="15" r="4.2" />
                    <circle cx="16.5" cy="10.5" r="4.5" />
                    <circle cx="23.5" cy="10.5" r="4.5" />
                    <circle cx="27.5" cy="15" r="4.2" />
                    <circle cx="20" cy="9.5" r="4" />
                </g>
            )}
            {hairStyle === "short" && (
                <path
                    d="M11.5 18c0-5.3 3.6-9 8.5-9s8.5 3.7 8.5 9c-2-2.8-5.1-4-8.5-4s-6.5 1.2-8.5 4Z"
                    fill={hairColor}
                />
            )}
            {hairStyle === "long" && (
                <path
                    d="M10.5 19.5c0-6.4 4.1-10.5 9.5-10.5s9.5 4.1 9.5 10.5v10.5c-1.8-1.2-2.4-4.3-2.4-7.2-2.1 1.1-4.7 1.7-7.1 1.7s-5-.6-7.1-1.7c0 2.9-.6 6-2.4 7.2V19.5Z"
                    fill={hairColor}
                />
            )}
            {hairStyle === "wavy" && (
                <path
                    d="M11 18.5c0-5.6 3.7-9.5 9-9.5s9 3.9 9 9.5c-1.5-1.3-2.4-3-3.2-4.4-1.9 1.7-4 2.5-5.8 2.5s-3.9-.8-5.8-2.5c-.8 1.4-1.7 3.1-3.2 4.4Z"
                    fill={hairColor}
                />
            )}
            {hairStyle === "straight" && (
                <path
                    d="M11.5 18.5c0-5.5 3.6-9.5 8.5-9.5s8.5 4 8.5 9.5c-2.2-1.8-5.1-2.6-8.5-2.6s-6.3.8-8.5 2.6Z"
                    fill={hairColor}
                />
            )}
            {hairStyle === "bun" && (
                <g fill={hairColor}>
                    <circle cx="20" cy="7.5" r="3.6" />
                    <path d="M11.5 18c0-5.3 3.6-9 8.5-9s8.5 3.7 8.5 9c-2-2.8-5.1-4-8.5-4s-6.5 1.2-8.5 4Z" />
                </g>
            )}

            {/* Eyes */}
            <circle cx="16.7" cy="19.2" r="1.05" fill={FALLBACK_EYE} />
            <circle cx="23.3" cy="19.2" r="1.05" fill={FALLBACK_EYE} />

            {/* Mouth */}
            <path
                d="M17.4 22.6c1.5 1.4 3.7 1.4 5.2 0"
                fill="none"
                stroke={FALLBACK_EYE}
                strokeOpacity="0.55"
                strokeWidth="0.9"
                strokeLinecap="round"
            />
        </svg>
    );
}

/**
 * Renders a member avatar using the backend `avatar` object:
 * - valid `face` URL -> real image (falls back on load failure)
 * - avatar object without a usable face -> generated SVG from provided props
 * - null avatar -> professional initials fallback (EN/AR aware)
 */
export function MemberAvatar({
    avatar,
    name,
    className,
    decorative = false,
}: MemberAvatarProps) {
    const [failedFaceUrl, setFailedFaceUrl] = useState<string | null>(null);
    const faceUrl = getValidAvatarFaceUrl(avatar?.face);
    const showFaceImage =
        faceUrl !== null && failedFaceUrl !== faceUrl;

    const wrapperClassName = cn(
        "relative grid size-7.5 shrink-0 place-items-center overflow-hidden rounded-full bg-dashboard-team-violet font-readex text-12 leading-[1.55] font-semibold text-white",
        className,
    );

    if (showFaceImage && faceUrl) {
        return (
            <span
                className={wrapperClassName}
                role={decorative ? undefined : "img"}
                aria-label={decorative ? undefined : name}
                aria-hidden={decorative ? true : undefined}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={faceUrl}
                    alt={decorative ? "" : name}
                    className="size-full object-cover"
                    onError={() => setFailedFaceUrl(faceUrl)}
                />
            </span>
        );
    }

    if (avatar) {
        return (
            <span className={wrapperClassName}>
                <GeneratedAvatar
                    avatar={avatar}
                    label={name}
                    decorative={decorative}
                />
            </span>
        );
    }

    return (
        <span
            className={wrapperClassName}
            role={decorative ? undefined : "img"}
            aria-label={decorative ? undefined : name}
            aria-hidden={decorative ? true : undefined}
        >
            {getMemberInitials(name)}
        </span>
    );
}
