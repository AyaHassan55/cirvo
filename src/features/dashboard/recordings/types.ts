export type RecordingStatus =
    | "uploaded"
    | "uploading"
    | "retrying"
    | "failed"
    | "queued";

export interface RecordingRetryInfo {
    attempt: number;
    maxAttempts: number;
    nextInSeconds: number;
}

export interface RecordingRow {
    id: string;
    session: string;
    /** `yyyy-mm-dd` — formatted per locale by the table. */
    dateIso: string;
    host: string;
    duration: string;
    size: string;
    status: RecordingStatus;
    /** 0–100, rendered only while an upload is in progress (uploading/retrying). */
    progressPct?: number;
    /** Present on the `retrying` row ("Attempt 2 of 5, next in 30s"). */
    retry?: RecordingRetryInfo;
}

export interface DriveConnection {
    account: string;
    folderPath: string;
}
