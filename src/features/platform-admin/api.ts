"use server";

import { fetchAuth } from "@/lib/auth/api-client";

import type {
    CreatePlatformOrganizationInput,
    CreatePlatformPlanInput,
    OrganizationStatus,
    PlatformInboxFilters,
    PlatformInboxMessage,
    PlatformOrganization,
    PlatformOverviewStats,
    PlatformPaginated,
    PlatformPaginationMeta,
    PlatformPlan,
    PlatformPlanContent,
    PlatformSitePageDetail,
    PlatformSitePageSummary,
    UpdatePlatformPlanInput,
} from "@/features/platform-admin/types";

/** Safely reads a response body as a JSON record. */
async function readJson(response: Response): Promise<Record<string, unknown>> {
    const payload: unknown = await response.json().catch(() => null);
    return asRecord(payload) ?? {};
}

/** Extracts a human readable message from an error response body. */
async function readErrorMessage(
    response: Response,
    fallback: string,
): Promise<string> {
    const payload: unknown = await response.json().catch(() => null);
    const record = asRecord(payload);
    if (!record) return fallback;

    const direct = record.message ?? record.error;
    if (typeof direct === "string" && direct.trim()) return direct.trim();

    const errors = asRecord(record.errors);
    if (errors) {
        const first = Object.values(errors)
            .flatMap((entry) => (Array.isArray(entry) ? entry : [entry]))
            .find((entry): entry is string => typeof entry === "string" && entry.trim().length > 0);
        if (first) return first.trim();
    }

    return fallback;
}

function asRecord(value: unknown): Record<string, unknown> | null {
    return typeof value === "object" && value !== null && !Array.isArray(value)
        ? (value as Record<string, unknown>)
        : null;
}

function asString(value: unknown, fallback = ""): string {
    if (typeof value === "string") return value;
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    return fallback;
}

function asNumber(value: unknown): number | null {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
}

function asBoolean(value: unknown): boolean {
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value !== 0;
    if (typeof value === "string") {
        const normalized = value.trim().toLowerCase();
        return normalized === "true" || normalized === "1" || normalized === "yes";
    }
    return false;
}

function readPath(source: Record<string, unknown>, path: string): unknown {
    let current: unknown = source;
    for (const segment of path.split(".")) {
        const record = asRecord(current);
        if (!record) return undefined;
        current = record[segment];
    }
    return current;
}

function readNumber(
    source: Record<string, unknown>,
    paths: string[],
    fallback = 0,
): number {
    for (const path of paths) {
        const parsed = asNumber(readPath(source, path));
        if (parsed !== null) return parsed;
    }
    return fallback;
}

function unwrapData(payload: unknown): unknown {
    const record = asRecord(payload);
    if (record && "data" in record && record.data !== undefined) {
        return record.data;
    }
    return payload;
}

function extractItems(payload: unknown, keys: string[]): unknown[] {
    if (Array.isArray(payload)) return payload;

    const record = asRecord(payload);
    if (!record) return [];

    const data = record.data;
    if (Array.isArray(data)) return data;

    const nestedData = asRecord(data);
    if (nestedData) {
        for (const key of [...keys, "data", "items"]) {
            const candidate = nestedData[key];
            if (Array.isArray(candidate)) return candidate;
        }
    }

    for (const key of keys) {
        const candidate = record[key];
        if (Array.isArray(candidate)) return candidate;
    }

    return [];
}

function normalizeMeta(
    payload: unknown,
    perPage: number,
    total: number,
): PlatformPaginationMeta {
    const record = asRecord(payload);
    const meta =
        asRecord(record?.meta) ??
        asRecord(asRecord(record?.data)?.meta) ??
        record ??
        {};

    const currentPage =
        asNumber(meta.currentPage) ?? asNumber(meta.current_page) ?? 1;
    const lastPage =
        asNumber(meta.lastPage) ??
        asNumber(meta.last_page) ??
        Math.max(1, Math.ceil(total / Math.max(perPage, 1)));
    const resolvedPerPage =
        asNumber(meta.perPage) ?? asNumber(meta.per_page) ?? perPage;
    const resolvedTotal = asNumber(meta.total) ?? total;
    const from = asNumber(meta.from);
    const to = asNumber(meta.to);

    return {
        currentPage: Math.max(currentPage, 1),
        lastPage: Math.max(lastPage, 1),
        perPage: Math.max(resolvedPerPage, 1),
        total: Math.max(resolvedTotal, 0),
        from,
        to,
    };
}

function normalizeOrganization(raw: unknown): PlatformOrganization | null {
    const record = asRecord(raw);
    if (!record) return null;

    const id = asString(record.id);
    if (!id) return null;

    const rawStatus = asString(record.status).toLowerCase();
    const status: OrganizationStatus =
        rawStatus === "active" ||
        rawStatus === "suspended" ||
        rawStatus === "pending" ||
        rawStatus === "rejected"
            ? rawStatus
            : "pending";

    return {
        id,
        name: asString(record.name, "—"),
        slug: asString(record.slug),
        timezone: asString(record.timezone),
        status,
        min_attendance_percent: asNumber(record.min_attendance_percent) ?? undefined,
        student_count:
            record.student_count === undefined || record.student_count === null
                ? undefined
                : asString(record.student_count),
        rejection_reason:
            typeof record.rejection_reason === "string"
                ? record.rejection_reason
                : null,
        ai_transcripts_available:
            typeof record.ai_transcripts_available === "boolean"
                ? record.ai_transcripts_available
                : undefined,
        created_at: asString(record.created_at),
        admin: asRecord(record.admin)
            ? {
                  name: asString(asRecord(record.admin)?.name),
                  email: asString(asRecord(record.admin)?.email),
                  phone: asString(asRecord(record.admin)?.phone),
              }
            : undefined,
    };
}

function normalizePlan(raw: unknown): PlatformPlan | null {
    const record = asRecord(raw);
    if (!record) return null;

    const key = asString(record.key);
    const id = asString(record.id, key);
    if (!id && !key) return null;

    const content: PlatformPlanContent[] = Array.isArray(record.content)
        ? record.content
              .map((entry) => {
                  const contentRecord = asRecord(entry);
                  if (!contentRecord) return null;
                  return {
                      locale: asString(contentRecord.locale),
                      features: Array.isArray(contentRecord.features)
                          ? contentRecord.features.map((item) => asString(item)).filter(Boolean)
                          : [],
                  };
              })
              .filter((entry): entry is PlatformPlanContent => entry !== null)
        : [];

    const features = Array.isArray(record.features)
        ? record.features.map((item) => asString(item)).filter(Boolean)
        : undefined;

    return {
        id,
        key: key || id,
        price: asNumber(record.price) ?? 0,
        active:
            typeof record.active === "boolean" ? record.active : asBoolean(record.active),
        sort: asNumber(record.sort) ?? undefined,
        seats: asNumber(record.seats),
        workspaces: asNumber(record.workspaces),
        rooms: asNumber(record.rooms),
        storage_gb: asNumber(record.storage_gb),
        guest_minutes: asNumber(record.guest_minutes),
        features,
        content: content.length > 0 ? content : undefined,
    };
}

function normalizeSitePage(raw: unknown): PlatformSitePageSummary | null {
    const record = asRecord(raw);
    if (!record) return null;

    const page = asString(record.page) || asString(record.key) || asString(record.slug);
    const locale = asString(record.locale) || asString(record.language);
    if (!page || !locale) return null;

    const lastEdited =
        record.last_edited_at ?? record.lastEditedAt ?? record.updated_at ?? null;

    return {
        page,
        locale,
        last_edited_at:
            typeof lastEdited === "string" && lastEdited.trim() ? lastEdited : null,
    };
}

function normalizeInboxMessage(raw: unknown): PlatformInboxMessage | null {
    const record = asRecord(raw);
    if (!record) return null;

    const id = asString(record.id);
    if (!id) return null;

    const handledRaw = record.handled ?? record.handeled;

    return {
        id,
        name: asString(record.name, "—"),
        email: asString(record.email),
        phone:
            typeof record.phone === "string" && record.phone.trim()
                ? record.phone
                : null,
        organization:
            typeof record.organization === "string" && record.organization.trim()
                ? record.organization
                : null,
        team_size:
            record.team_size === undefined || record.team_size === null
                ? null
                : asString(record.team_size),
        message: typeof record.message === "string" ? record.message : null,
        locale:
            typeof record.locale === "string" && record.locale.trim()
                ? record.locale
                : null,
        created_at: asString(record.created_at),
        handled: asBoolean(handledRaw),
    };
}

/**
 * GET /platform/overview
 * Platform overview statistics for platform admins.
 */
export async function getPlatformOverview(): Promise<PlatformOverviewStats> {
    const { response } = await fetchAuth("/platform/overview", {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(
            await readErrorMessage(response, "Failed to load platform overview."),
        );
    }

    const payload = await readJson(response);
    const data = asRecord(unwrapData(payload)) ?? payload;

    return {
        totalOrganizations: readNumber(data, [
            "totalOrganizations",
            "total_organizations",
            "stats.totalOrganizations",
            "stats.total_organizations",
            "organizations.total",
        ]),
        activeOrganizations: readNumber(data, [
            "activeOrganizations",
            "active_organizations",
            "stats.activeOrganizations",
            "stats.active_organizations",
            "organizations.active",
        ]),
        suspendedOrganizations: readNumber(data, [
            "suspendedOrganizations",
            "suspended_organizations",
            "stats.suspendedOrganizations",
            "stats.suspended_organizations",
            "organizations.suspended",
        ]),
        pendingOrganizations: readNumber(data, [
            "pendingOrganizations",
            "pending_organizations",
            "stats.pendingOrganizations",
            "stats.pending_organizations",
            "organizations.pending",
        ]),
        rejectedOrganizations: readNumber(data, [
            "rejectedOrganizations",
            "rejected_organizations",
            "stats.rejectedOrganizations",
            "stats.rejected_organizations",
            "organizations.rejected",
        ]),
        totalUsers: readNumber(data, [
            "totalUsers",
            "total_users",
            "stats.totalUsers",
            "stats.total_users",
            "users.total",
        ]),
        activeUsers: readNumber(data, [
            "activeUsers",
            "active_users",
            "stats.activeUsers",
            "stats.active_users",
            "users.active",
        ]),
        platformAdmins: readNumber(data, [
            "platformAdmins",
            "platform_admins",
            "stats.platformAdmins",
            "stats.platform_admins",
            "users.platformAdmins",
        ]),
        totalRevenue: readNumber(data, [
            "totalRevenue",
            "total_revenue",
            "stats.totalRevenue",
            "stats.total_revenue",
            "billing.totalRevenue",
            "billing.total_revenue",
        ]),
        monthlyRevenue: readNumber(data, [
            "monthlyRevenue",
            "monthly_revenue",
            "stats.monthlyRevenue",
            "stats.monthly_revenue",
            "billing.monthlyRevenue",
            "billing.monthly_revenue",
        ]),
        totalInvoices: readNumber(data, [
            "totalInvoices",
            "total_invoices",
            "stats.totalInvoices",
            "stats.total_invoices",
            "billing.totalInvoices",
            "billing.total_invoices",
        ]),
        paidInvoices: readNumber(data, [
            "paidInvoices",
            "paid_invoices",
            "stats.paidInvoices",
            "stats.paid_invoices",
            "billing.paidInvoices",
            "billing.paid_invoices",
        ]),
        openInvoices: readNumber(data, [
            "openInvoices",
            "open_invoices",
            "stats.openInvoices",
            "stats.open_invoices",
            "billing.openInvoices",
            "billing.open_invoices",
        ]),
        totalWorkspaces: readNumber(data, [
            "totalWorkspaces",
            "total_workspaces",
            "stats.totalWorkspaces",
            "stats.total_workspaces",
        ]),
        totalRooms: readNumber(data, [
            "totalRooms",
            "total_rooms",
            "stats.totalRooms",
            "stats.total_rooms",
        ]),
        totalStorageUsed: readNumber(data, [
            "totalStorageUsed",
            "total_storage_used",
            "stats.totalStorageUsed",
            "stats.total_storage_used",
        ]),
        weeklySignups: readNumber(data, [
            "weeklySignups",
            "weekly_signups",
            "stats.weeklySignups",
            "stats.weekly_signups",
        ]),
        unhandledMessages: readNumber(data, [
            "unhandledMessages",
            "unhandled_messages",
            "stats.unhandledMessages",
            "stats.unhandled_messages",
            "inbox.unhandled",
        ]),
    };
}

/**
 * GET /platform/organizations?status=...
 * List all organizations, filterable by status.
 */
export async function listPlatformOrganizations(
    status?: OrganizationStatus,
    page: number = 1,
    perPage: number = 20,
): Promise<PlatformPaginated<PlatformOrganization>> {
    const params = new URLSearchParams({
        page: String(page),
        perPage: String(perPage),
    });
    if (status) params.append("status", status);

    const { response } = await fetchAuth(`/platform/organizations?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(
            await readErrorMessage(response, "Failed to load organizations."),
        );
    }

    const payload: unknown = await response.json().catch(() => null);
    const items = extractItems(payload, ["organizations"])
        .map(normalizeOrganization)
        .filter((item): item is PlatformOrganization => item !== null);

    return {
        data: items,
        meta: normalizeMeta(payload, perPage, items.length),
    };
}

/**
 * POST /platform/organizations
 * Create a new organization and its first admin.
 */
export async function createPlatformOrganization(
    input: CreatePlatformOrganizationInput,
): Promise<PlatformOrganization> {
    const { response } = await fetchAuth("/platform/organizations", {
        method: "POST",
        cache: "no-store",
        body: JSON.stringify(input),
    });

    if (!response.ok) {
        throw new Error(
            await readErrorMessage(response, "Failed to create organization."),
        );
    }

    const payload = await readJson(response);
    const organization = normalizeOrganization(unwrapData(payload));
    return (
        organization ?? {
            id: "",
            name: input.name,
            slug: input.slug,
            timezone: input.timezone,
            status: "active",
            created_at: new Date().toISOString(),
        }
    );
}

/**
 * POST /platform/organizations/{organization}/approve
 * Approve a self-registered (pending or rejected) organization.
 */
export async function approvePlatformOrganization(
    organizationId: string,
): Promise<PlatformOrganization> {
    const { response } = await fetchAuth(
        `/platform/organizations/${encodeURIComponent(organizationId)}/approve`,
        {
            method: "POST",
            cache: "no-store",
        },
    );

    if (!response.ok) {
        throw new Error(
            await readErrorMessage(response, "Failed to approve organization."),
        );
    }

    const payload = await readJson(response);
    return (
        normalizeOrganization(unwrapData(payload)) ?? {
            id: organizationId,
            name: "",
            slug: "",
            timezone: "",
            status: "active",
            created_at: new Date().toISOString(),
        }
    );
}

/**
 * POST /platform/organizations/{organization}/reject
 * Reject a pending organization, with a reason.
 */
export async function rejectPlatformOrganization(
    organizationId: string,
    reason: string,
): Promise<PlatformOrganization> {
    const { response } = await fetchAuth(
        `/platform/organizations/${encodeURIComponent(organizationId)}/reject`,
        {
            method: "POST",
            cache: "no-store",
            body: JSON.stringify({ reason }),
        },
    );

    if (!response.ok) {
        throw new Error(
            await readErrorMessage(response, "Failed to reject organization."),
        );
    }

    const payload = await readJson(response);
    return (
        normalizeOrganization(unwrapData(payload)) ?? {
            id: organizationId,
            name: "",
            slug: "",
            timezone: "",
            status: "rejected",
            rejection_reason: reason,
            created_at: new Date().toISOString(),
        }
    );
}

/**
 * GET /platform/plans - All plans, including inactive ones
 */
export async function listPlatformPlans(
    page: number = 1,
    perPage: number = 20,
): Promise<PlatformPaginated<PlatformPlan>> {
    const params = new URLSearchParams({
        page: String(page),
        perPage: String(perPage),
    });

    const { response } = await fetchAuth(`/platform/plans?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Failed to load plans."));
    }

    const payload: unknown = await response.json().catch(() => null);
    const items = extractItems(payload, ["plans"])
        .map(normalizePlan)
        .filter((item): item is PlatformPlan => item !== null);

    return {
        data: items,
        meta: normalizeMeta(payload, perPage, items.length),
    };
}

/**
 * POST /platform/plans - Create a plan
 */
export async function createPlatformPlan(
    input: CreatePlatformPlanInput,
): Promise<PlatformPlan> {
    const { response } = await fetchAuth("/platform/plans", {
        method: "POST",
        cache: "no-store",
        body: JSON.stringify(input),
    });

    if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Failed to create plan."));
    }

    const payload = await readJson(response);
    return (
        normalizePlan(unwrapData(payload)) ?? {
            id: input.key,
            key: input.key,
            price: input.price,
            active: input.active ?? true,
        }
    );
}

/**
 * PATCH /platform/plans/{plan} - Change a plan (plans are never deleted; set active: false instead)
 */
export async function updatePlatformPlan(
    planId: string,
    input: UpdatePlatformPlanInput,
): Promise<PlatformPlan> {
    const { response } = await fetchAuth(
        `/platform/plans/${encodeURIComponent(planId)}`,
        {
            method: "PATCH",
            cache: "no-store",
            body: JSON.stringify(input),
        },
    );

    if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Failed to update plan."));
    }

    const payload = await readJson(response);
    return (
        normalizePlan(unwrapData(payload)) ?? {
            id: planId,
            key: planId,
            price: input.price ?? 0,
            active: input.active ?? true,
        }
    );
}

/**
 * GET /platform/site - Every website page and language, with when it was last edited
 */
export async function listPlatformSitePages(): Promise<{
    data: PlatformSitePageSummary[];
}> {
    const { response } = await fetchAuth("/platform/site", {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Failed to load site pages."));
    }

    const payload: unknown = await response.json().catch(() => null);
    const items = extractItems(payload, ["pages", "sitePages", "site_pages"])
        .map(normalizeSitePage)
        .filter((item): item is PlatformSitePageSummary => item !== null);

    return { data: items };
}

function extractTextBlocks(payload: unknown): string[] {
    const record = asRecord(payload);
    const source = asRecord(unwrapData(payload)) ?? record;
    const candidates = [
        source?.default_text,
        source?.content,
        source?.text,
        record?.default_text,
        record?.content,
    ];

    for (const candidate of candidates) {
        if (Array.isArray(candidate)) {
            return candidate.map((item) => asString(item)).filter((item) => item.length > 0);
        }
        if (typeof candidate === "string") {
            return candidate.split("\n");
        }
    }
    return [];
}

/**
 * GET /platform/site/{page}/{locale} - One page in one language, with its default text
 */
export async function getPlatformSitePage(
    page: string,
    locale: "en" | "ar",
): Promise<PlatformSitePageDetail> {
    const { response } = await fetchAuth(
        `/platform/site/${encodeURIComponent(page)}/${encodeURIComponent(locale)}`,
        {
            method: "GET",
            cache: "no-store",
        },
    );

    if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Failed to load site page."));
    }

    const payload: unknown = await response.json().catch(() => null);

    return {
        page,
        locale,
        content: extractTextBlocks(payload),
    };
}

/**
 * PATCH /platform/site/{page}/{locale} - Replace the text of one page in one language
 */
export async function updatePlatformSitePage(
    page: string,
    locale: "en" | "ar",
    content: string[],
): Promise<{ page: string; locale: string }> {
    const { response } = await fetchAuth(
        `/platform/site/${encodeURIComponent(page)}/${encodeURIComponent(locale)}`,
        {
            method: "PATCH",
            cache: "no-store",
            body: JSON.stringify({ content }),
        },
    );

    if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Failed to update site page."));
    }

    return { page, locale };
}

/**
 * PATCH /platform/site/{page}/{locale} - Reset one page in one language to its default text
 */
export async function resetPlatformSitePage(
    page: string,
    locale: "en" | "ar",
): Promise<{ page: string; locale: string }> {
    const { response } = await fetchAuth(
        `/platform/site/${encodeURIComponent(page)}/${encodeURIComponent(locale)}`,
        {
            method: "PATCH",
            cache: "no-store",
        },
    );

    if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Failed to reset site page."));
    }

    return { page, locale };
}

/**
 * POST /website/contact - Website contact form (stored for platform admins, limited to 5 per hour per IP)
 */
export async function submitWebsiteContactForm(input: {
    name: string;
    organization: string;
    email: string;
    phone?: string | null;
    team_size?: string | null;
    message: string;
    locale: "en" | "ar";
}): Promise<{ id: string; success: boolean }> {
    const { response } = await fetchAuth("/website/contact", {
        method: "POST",
        cache: "no-store",
        body: JSON.stringify(input),
    });

    if (!response.ok) {
        throw new Error(
            await readErrorMessage(response, "Failed to submit contact form."),
        );
    }

    const payload = await readJson(response);
    return {
        id: asString(payload.id ?? asRecord(payload.data)?.id),
        success: payload.success !== false,
    };
}

/**
 * GET /platform/inbox - Platform inbox: list contact messages
 */
export async function listPlatformInbox(
    filters: Partial<PlatformInboxFilters> = {},
): Promise<PlatformPaginated<PlatformInboxMessage>> {
    const page = filters.page ?? 1;
    const perPage = filters.perPage ?? 20;
    const params = new URLSearchParams({
        page: String(page),
        perPage: String(perPage),
    });
    if (filters.status) params.append("status", filters.status);

    const { response } = await fetchAuth(`/platform/inbox?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Failed to load messages."));
    }

    const payload: unknown = await response.json().catch(() => null);
    const items = extractItems(payload, ["messages", "inbox", "contactMessages"])
        .map(normalizeInboxMessage)
        .filter((item): item is PlatformInboxMessage => item !== null);

    return {
        data: items,
        meta: normalizeMeta(payload, perPage, items.length),
    };
}

/**
 * PATCH /platform/inbox/{message} - Mark a contact message as handled or reopen it.
 */
export async function updatePlatformInboxMessage(
    messageId: string,
    input: { handled: boolean },
): Promise<{ id: string; handled: boolean }> {
    const { response } = await fetchAuth(
        `/platform/inbox/${encodeURIComponent(messageId)}`,
        {
            method: "PATCH",
            cache: "no-store",
            body: JSON.stringify(input),
        },
    );

    if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Failed to update message."));
    }

    return { id: messageId, handled: input.handled };
}

/**
 * DELETE /platform/inbox/{message} - Delete a contact message.
 */
export async function deletePlatformInboxMessage(
    messageId: string,
): Promise<{ id: string }> {
    const { response } = await fetchAuth(
        `/platform/inbox/${encodeURIComponent(messageId)}`,
        {
            method: "DELETE",
            cache: "no-store",
        },
    );

    if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Failed to delete message."));
    }

    return { id: messageId };
}
