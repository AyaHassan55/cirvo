"use client";

import { useMemo, useState } from "react";

import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { filterStudents, PANEL_DATA, STUDENTS } from "../data/students-data";
import type { StudentFilter } from "../types";
import { KpiCards } from "./kpi-cards";
import { StudentPanel } from "./student-panel";
import { StudentsControls } from "./students-controls";
import { StudentsTable } from "./students-table";

export function StudentsDashboard() {
    const [filter, setFilter] = useState<StudentFilter>("all");
    const [search, setSearch] = useState("");
    const [selectedId, setSelectedId] = useState<string>(PANEL_DATA.id);

    const visibleRows = useMemo(() => {
        const filtered = filterStudents(STUDENTS, filter);
        if (!search.trim()) return filtered;
        const q = search.trim().toLowerCase();
        return filtered.filter(
            (row) =>
                row.name.toLowerCase().includes(q) ||
                row.mobile.includes(q) ||
                row.mentor.toLowerCase().includes(q),
        );
    }, [filter, search]);

    return (
        <div className="flex flex-col gap-6">
            <KpiCards />

            <SectionFadeIn delay={0.1}>
                <div className="flex flex-col gap-[18px] xl:flex-row">
                    <div className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-[18px] border border-dashboard-students-border bg-card p-[18px]">
                        <StudentsControls
                            filter={filter}
                            search={search}
                            onFilterChange={setFilter}
                            onSearchChange={setSearch}
                        />
                        <StudentsTable
                            rows={visibleRows}
                            selectedId={selectedId}
                            onSelect={setSelectedId}
                        />
                    </div>

                    <StudentPanel data={PANEL_DATA} />
                </div>
            </SectionFadeIn>
        </div>
    );
}
