interface AccessDeniedProps {
    title: string;
    description: string;
}

export function AccessDenied({ title, description }: AccessDeniedProps) {
    return (
        <div
            role="alert"
            className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-[14px] border border-gray-200 bg-card px-4 py-8 text-center"
        >
            <p className="font-inter text-16 font-semibold leading-5.5 text-gray-950">
                {title}
            </p>
            <p className="max-w-md font-inter text-14 leading-5 text-gray-400">
                {description}
            </p>
        </div>
    );
}
