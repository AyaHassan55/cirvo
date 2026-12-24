const customers = [
    "Nadeem Academy",
    "Orbit Labs",
    "Masar Bootcamp",
    "Qimma Tech",
    "Lumen School",
];

export function CustomersSection() {
    return (
        <section
            aria-label="Our customers"
            className="border-b border-border bg-background"
        >
            <div className="website-container flex min-h-[76px] flex-wrap items-center justify-center gap-x-10 gap-y-4 py-5 sm:justify-between sm:gap-x-6">
                {customers.map((customer) => (
                    <span
                        key={customer}
                        className="whitespace-nowrap text-sm font-medium text-text-muted/80"
                    >
                        {customer}
                    </span>
                ))}
            </div>
        </section>
    );
}