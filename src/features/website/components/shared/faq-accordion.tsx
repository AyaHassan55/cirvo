"use client";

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
            className="mx-auto w-full max-w-[845px] gap-3"
        >
            {items.map((item, index) => (
                <AccordionItem
                    key={item.question}
                    value={`item-${index}`}
                    className="overflow-hidden rounded-[16px] border-none bg-[#F0EFF5] px-6 py-6"
                >
                    <AccordionTrigger className="gap-4 p-0 text-start text-[16px] font-medium leading-[22px] text-[#202226] hover:no-underline [&_[data-slot=accordion-trigger-icon]]:hidden">
                        <span className="flex-1">{item.question}</span>

                        <span
                            aria-hidden="true"
                            className="relative flex h-6 w-5 shrink-0 items-center justify-center text-[20px] font-semibold leading-none text-[#5E678A]"
                        >
                            <span className="group-aria-expanded/accordion-trigger:hidden">
                                +
                            </span>
                            <span className="hidden group-aria-expanded/accordion-trigger:block">
                                −
                            </span>
                        </span>
                    </AccordionTrigger>

                    <AccordionContent className="pb-0 pt-[10px] font-readex text-[16px] font-normal leading-[22px] text-[#5E678A]">
                        {item.answer}
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
}
