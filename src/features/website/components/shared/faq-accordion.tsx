
"use client";

import { Plus, Minus } from "lucide-react";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

interface FAQ {
    question: string;
    answer: string;
}

interface FAQAccordionProps {
    items: FAQ[];
}

export function FAQAccordion({ items }: FAQAccordionProps) {
    return (
        <Accordion
            type="single"
            collapsible
            defaultValue="item-0"
            className="mx-auto w-full max-w-[760px] gap-2"
        >
            {items.map((item, index) => (
                <AccordionItem
                    key={item.question}
                    value={`item-${index}`}
                    className="overflow-hidden rounded-xl border-none bg-[#F0EFF5] px-4"
                >
                    <AccordionTrigger className="gap-4 py-3 text-start text-xs font-medium text-foreground hover:no-underline [&_[data-slot=accordion-trigger-icon]]:hidden">
                        <span>{item.question}</span>

                        <span className="relative flex size-4 shrink-0 items-center justify-center text-[#7C86A8]">
                            <Plus className="absolute size-3.5 group-aria-expanded/accordion-trigger:hidden" />
                            <Minus className="absolute hidden size-3.5 group-aria-expanded/accordion-trigger:block" />
                        </span>
                    </AccordionTrigger>

                    <AccordionContent className="pb-3 text-xs leading-5 text-text-muted">
                        {item.answer}
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
}
