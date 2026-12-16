
import type { LucideIcon } from "lucide-react";

export interface ComparisonItem {
    title?: string;
    description: string;
    icon?: LucideIcon;
}

export interface ComparisonCardProps {
    title: string;
    items: ComparisonItem[];
    variant: "traditional" | "cirvo";
}
