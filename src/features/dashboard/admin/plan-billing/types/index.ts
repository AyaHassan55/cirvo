export type InvoiceStatus = "trial" | "paid";

/** One row of the "Usage this month" card (Figma 360:18641 – 360:18660). */
export interface UsageMetric {
    /** Translation key suffix, e.g. `seats` → `usage.metrics.seats`. */
    id: string;
    /** Pre-formatted "used / limit" figure, e.g. `46 / 60`. */
    value: string;
    /** Fill ratio of the progress bar, `0` – `1`. */
    ratio: number;
}

/** One row of the invoices table (Figma 360:18683 – 360:18713). */
export interface Invoice {
    id: string;
    /** Translation key suffix of the billing month, e.g. `nov`. */
    month: string;
    /** Translation key suffix of the plan change, e.g. `starterToAcademy`. */
    plan: string;
    /** Pre-formatted money figure, e.g. `$120.00`. */
    amount: string;
    status: InvoiceStatus;
}
