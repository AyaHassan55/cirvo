const accessLinks = [
    {
        icon: "↗",
        title: "Private workspace link",
        description: "Still needs sign-in and membership",
        status: "Active",
    },
    {
        icon: "↗",
        title: "Public guest link",
        description: "Guests: Dec 6 · max 20 guests · host approval",
        status: "Active",
    },
    {
        icon: "♙",
        title: "Member invitation",
        description: "For a pending, approved member",
        status: "Active",
    },
    {
        icon: "♧",
        title: "Passwordless link",
        description: "Single-use · bound to one person · 15 min",
        status: "Active",
    },
];

export function AccessLinksVisual() {
    return (
        <div className="rounded-2xl bg-[#F0EDFF] p-4 sm:p-5">
            <div className="space-y-2 rounded-xl border border-[#E4E1EC] bg-white p-3 shadow-sm">
                {accessLinks.map((link) => (
                    <div
                        key={link.title}
                        className="flex items-center gap-3 rounded-lg border border-[#E9E9ED] bg-[#FAFAFB] px-3 py-3"
                    >
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#F0EDFF] text-sm text-primary">
                            {link.icon}
                        </span>

                        <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold text-foreground">
                                {link.title}
                            </p>
                            <p className="mt-1 truncate text-[9px] text-text-muted">
                                {link.description}
                            </p>
                        </div>

                        <span className="shrink-0 text-[9px] font-semibold text-emerald-600">
                            • {link.status}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}