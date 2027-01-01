const customers = [
    "Nadeem Academy",
    "Orbit Labs",
    "Masar Bootcamp",
    "Qimma Tech",
    "Lumen School",
];

export function CustomersSection() {
    return (
        <section aria-label="Our customers" className="bg-white">
            <div className="website-container flex min-h-[93px] flex-wrap items-center justify-center gap-x-10 gap-y-3 py-6 xl:gap-x-[144px]">
                {customers.map((customer) => (
                    <span
                        key={customer}
                        className="whitespace-nowrap text-[16px] font-medium leading-7 text-[#5E678A] sm:text-[18px]"
                    >
                        {customer}
                    </span>
                ))}
            </div>
        </section>
    );
}
