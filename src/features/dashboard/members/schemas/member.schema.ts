import { z } from "zod";
import { isSupportedCountry } from "libphonenumber-js";

import { isValidPhoneForCountry } from "@/features/auth/utils/phone";

import {
    MEMBER_ROLES,
    MEMBER_STATUSES,
    type CreateMemberFormValues,
    type MemberRole,
} from "../types";

export const MEMBER_NAME_MAX_LENGTH = 120;
export const MEMBER_SEARCH_MAX_LENGTH = 100;
export const MEMBER_TEAM_ID_MAX_LENGTH = 26;
export const MEMBER_PHONE_MAX_LENGTH = 30;

/**
 * E.164 international phone format, e.g. +201000000001.
 * The backend expects the country calling code in the phone value.
 */
export const MEMBER_PHONE_E164_PATTERN = /^\+[1-9]\d{1,14}$/;
const MEMBER_COUNTRY_PATTERN = /^[A-Za-z]{2}$/;

export interface CreateMemberValidationMessages {
    nameRequired: string;
    nameMax: string;
    phoneRequired: string;
    phoneInvalid: string;
    countryInvalid: string;
    roleRequired: string;
}

export function createMemberFormSchema(
    messages: CreateMemberValidationMessages,
) {
    return z
        .object({
            name: z
                .string()
                .trim()
                .min(1, messages.nameRequired)
                .max(MEMBER_NAME_MAX_LENGTH, messages.nameMax),
            countryCode: z
                .string()
                .refine(isSupportedCountry, messages.countryInvalid),
            phone: z
                .string()
                .trim()
                .min(1, messages.phoneRequired)
                .max(MEMBER_PHONE_MAX_LENGTH, messages.phoneInvalid),
            role: z.enum(MEMBER_ROLES, {
                error: messages.roleRequired,
            }),
        })
        .refine(
            (values) =>
                isValidPhoneForCountry(values.phone, values.countryCode),
            {
                message: messages.phoneInvalid,
                path: ["phone"],
            },
        );
}

export type CreateMemberFormInput = z.input<
    ReturnType<typeof createMemberFormSchema>
>;
export type CreateMemberFormOutput = z.output<
    ReturnType<typeof createMemberFormSchema>
>;

export const memberRoleSchema = z.enum(MEMBER_ROLES);
export const memberStatusSchema = z.enum(MEMBER_STATUSES);

export const MEMBER_REASON_MAX_LENGTH = 500;

export const updateMemberPayloadSchema = z.object({
    role: memberRoleSchema.optional(),
    status: z.enum(["active", "suspended", "deactivated"]).optional(),
    reason: z
        .string()
        .max(MEMBER_REASON_MAX_LENGTH)
        .nullable()
        .optional(),
});

export const revokeMemberSessionsPayloadSchema = z.object({
    reason: z
        .string()
        .max(MEMBER_REASON_MAX_LENGTH)
        .nullable()
        .optional(),
});

/** Server-side validation of the exact POST /orgs/{organization}/members body. */
export const createMemberPayloadSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1)
        .max(MEMBER_NAME_MAX_LENGTH),
    phone: z
        .string()
        .trim()
        .max(MEMBER_PHONE_MAX_LENGTH)
        .regex(MEMBER_PHONE_E164_PATTERN),
    country: z
        .string()
        .trim()
        .regex(MEMBER_COUNTRY_PATTERN)
        .transform((value) => value.toUpperCase())
        .optional(),
    role: memberRoleSchema,
});

/** Server-side validation of GET /orgs/{organization}/members query params. */
export const membersQuerySchema = z.object({
    role: memberRoleSchema.optional(),
    status: memberStatusSchema.optional(),
    search: z
        .string()
        .trim()
        .max(MEMBER_SEARCH_MAX_LENGTH)
        .optional(),
    teamId: z
        .string()
        .trim()
        .min(1)
        .max(MEMBER_TEAM_ID_MAX_LENGTH)
        .optional(),
    page: z.number().int().min(1),
});

export function toCreateMemberInput(
    values: CreateMemberFormValues | CreateMemberFormOutput,
): {
    name: string;
    phone: string;
    country: string;
    role: MemberRole;
} {
    return {
        name: values.name.trim(),
        phone: values.phone.trim(),
        country: values.countryCode.toUpperCase(),
        role: values.role,
    };
}
