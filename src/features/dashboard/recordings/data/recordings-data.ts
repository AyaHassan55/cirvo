import type { DriveConnection, RecordingRow } from "../types";

/**
 * Shared Recordings page mock data (Figma 360:21583).
 * Used by the Admin, Mentor and Student dashboards through `RecordingsPage`.
 */
export const DRIVE_CONNECTION: DriveConnection = {
    account: "ops@masar.academy",
    folderPath: "Cirvo Recordings / Masar Bootcamp / 2026 / 12",
};

export const RECORDINGS: readonly RecordingRow[] = [
    {
        id: "frontend-standup",
        session: "Frontend stand-up",
        dateIso: "2026-12-01",
        host: "Omar Haddad",
        duration: "48 min",
        size: "612 MB",
        status: "uploaded",
    },
    {
        id: "design-critique",
        session: "Design critique",
        dateIso: "2026-12-01",
        host: "Layla Mansour",
        duration: "1h 12m",
        size: "1.1 GB",
        status: "uploading",
        progressPct: 64,
    },
    {
        id: "backend-office-hours",
        session: "Backend office hours",
        dateIso: "2026-12-01",
        host: "Hany Fathy",
        duration: "55 min",
        size: "720 MB",
        status: "retrying",
        progressPct: 22,
        retry: { attempt: 2, maxAttempts: 5, nextInSeconds: 30 },
    },
    {
        id: "evening-track-qa",
        session: "Evening track Q&A",
        dateIso: "2026-12-01",
        host: "Omar Haddad",
        duration: "1h 30m",
        size: "1.4 GB",
        status: "failed",
    },
    {
        id: "ui-ux-studio",
        session: "UI/UX studio",
        dateIso: "2026-12-01",
        host: "Layla Mansour",
        duration: "2h 5m",
        size: "2.0 GB",
        status: "uploaded",
    },
    {
        id: "mentors-meeting",
        session: "Mentors meeting",
        dateIso: "2026-12-01",
        host: "Hany Fathy",
        duration: "25 min",
        size: "310 MB",
        status: "queued",
    },
];
