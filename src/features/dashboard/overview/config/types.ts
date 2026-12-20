/**
 * Data contracts for the reusable Mentor/Student Overview.
 *
 * The two Figma frames share one layout skeleton (greeting + banner, KPI row,
 * panel grid) but differ in theme, radius, panel contents and column count.
 * Each role page builds one `OverviewModel` from its own mock data and passes
 * it to `OverviewView` — every string is already translated (namespace-scoped)
 * so the feature never calls `getTranslations` for role-specific copy.
 */

/** Layout theme shared by a role's banner, KPI cards and panels. */
export type OverviewVariant = "mentor" | "student";

/** Greeting block shown above the banner. */
export interface GreetingModel {
    eyebrow: string;
    title: string;
    meta: string;
}

/** Action shown on the right of the greeting row. */
export interface BannerAction {
    label: string;
    href: string;
    /** "gradient" (Mentor) or "outline" (Student). */
    appearance: "gradient" | "outline";
}

/** Eyebrow row + action of the dark banner. */
export interface BannerModel {
    eyebrow: string;
    action: BannerAction;
}

export interface BannerModelWithGreeting extends GreetingModel {
    banner: BannerModel;
}

export type OverviewBanner = BannerModelWithGreeting | null;

export type OverviewKpiValueTone = "light" | "gradient";

/** One KPI card. `valueColor === "gradient"` paints the gradient card 1. */
export interface OverviewKpi {
    value: string;
    label: string;
    /** Rendered as a plain string (Mentor values may contain a `/`). */
    valueClassName?: string;
    valueColor?: OverviewKpiValueTone;
}

export interface OverviewKpiCard {
    kpis: OverviewKpi[];
}

/* ------------------------------------------------------------------ */
/* Panel contents (tagged union — only one shape is ever rendered)     */
/* ------------------------------------------------------------------ */

export type SessionStatus =
    | "upcoming"
    | "inProgress"
    | "completed"
    | "canceled";

export interface OverviewSessionRow {
    title: string;
    meta: string;
    /** Optional trailing time ("05:00 PM"). */
    time?: string;
    /** Tone + already-translated label of the status pill. */
    status: SessionStatus;
    statusLabel: string;
}

export type OverviewPersonStatus = "present" | "late" | "absent";

export interface OverviewPersonRow {
    name: string;
    group: string;
    /** Tone + already-translated label of the status pill. */
    status: OverviewPersonStatus;
    statusLabel: string;
}

export interface OverviewRecordingRow {
    title: string;
    meta: string;
}

export type OverviewPanelContent =
    | { kind: "session-list"; rows: OverviewSessionRow[] }
    | { kind: "people-list"; rows: OverviewPersonRow[] }
    | { kind: "mentor-note"; lines: string[] }
    | { kind: "recordings"; rows: OverviewRecordingRow[] };

export interface OverviewPanelModel {
    /** Unique React key. */
    id: string;
    title: string;
    content: OverviewPanelContent;
    /** Optional ghost button on the header row (Mentor "Schedule a session"). */
    action?: BannerAction;
}

/** One cell of the panel grid. */
export interface OverviewGridColumn {
    /** Grid column span (Mentor uses 2+1+2, Student 1+1+1). */
    span: number;
    /** Panel height in px (Mentor 214/286, Student 247). */
    height: number;
    panel: OverviewPanelModel;
}

export interface OverviewColumnGrid {
    columns: OverviewGridColumn[];
}

export type OverviewRow = OverviewBanner | OverviewKpiCard | OverviewColumnGrid;

export interface OverviewModel {
    variant: OverviewVariant;
    /** Full main content: greeting+banner row, KPI row, panel row. */
    rows: OverviewRow[];
}
