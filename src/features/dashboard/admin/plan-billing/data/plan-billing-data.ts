import type { Invoice, UsageMetric } from "../types";

/**
 * "Usage this month" metrics (Figma 360:18637 – 360:18660). `ratio` mirrors the
 * exact fill widths of the Figma progress bars (306.67 / 160 / 152 / 99.2 of a
 * 400px reference inside the 511px track).
 */
export const USAGE_METRICS: UsageMetric[] = [
    { id: "seats", value: "46 / 60", ratio: 46 / 60 },
    { id: "spaces", value: "2 / 5", ratio: 2 / 5 },
    { id: "recordingStorage", value: "38 GB / 100 GB", ratio: 38 / 100 },
    { id: "guestMinutes", value: "1240 / 5000", ratio: 1240 / 5000 },
];

/** Invoice history (Figma 360:18671 – 360:18713), newest first. */
export const INVOICES: Invoice[] = [
    {
        id: "inv-2026-11",
        month: "nov",
        plan: "starterToAcademy",
        amount: "$0.00",
        status: "trial",
    },
    {
        id: "inv-2026-10",
        month: "oct",
        plan: "starterToAcademy",
        amount: "$120.00",
        status: "paid",
    },
    {
        id: "inv-2026-09",
        month: "sep",
        plan: "starterToAcademy",
        amount: "$120.00",
        status: "paid",
    },
    {
        id: "inv-2026-08",
        month: "aug",
        plan: "starterToAcademy",
        amount: "$96.00",
        status: "paid",
    },
];
