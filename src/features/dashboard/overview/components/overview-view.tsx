import type { OverviewModel } from "../config/types";
import { OverviewBanner } from "./overview-banner";
import { OverviewGreeting } from "./overview-greeting";
import { OverviewKpiCard } from "./overview-kpi-card";
import { OverviewPanel } from "./overview-panel";

/**
 * Renders one role's Overview from its typed model:
 *   row 1 — greeting + dark gradient banner (null for the Student frame)
 *   row 2 — KPI cards
 *   row 3 — panel grid (column spans + per-panel height from the model)
 */
export function OverviewView({ model }: { model: OverviewModel }) {
    return (
        <div className="flex flex-col gap-6">
            {model.rows.map((row, index) => {
                if (row === null) return null;

                if ("banner" in row) {
                    return (
                        <div key="banner" className="flex flex-col gap-3">
                            <OverviewGreeting
                                eyebrow={row.eyebrow}
                                title={row.title}
                                meta={row.meta}
                            />
                            <OverviewBanner variant={model.variant} {...row} />
                        </div>
                    );
                }

                if ("kpis" in row) {
                    return (
                        <OverviewKpiCard
                            key="kpis"
                            variant={model.variant}
                            kpis={row.kpis}
                        />
                    );
                }

                return (
                    <div
                        key={`panels-${index}`}
                        className="grid grid-cols-5 gap-6"
                    >
                        {row.columns.map((column) => (
                            <div
                                key={column.panel.id}
                                style={{ gridColumn: `span ${column.span}` }}
                                className="min-w-0"
                            >
                                <OverviewPanel
                                    panel={column.panel}
                                    variant={model.variant}
                                    height={column.height}
                                />
                            </div>
                        ))}
                    </div>
                );
            })}
        </div>
    );
}
