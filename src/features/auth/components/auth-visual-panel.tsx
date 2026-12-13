export function AuthVisualPanel() {
    return (
        <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#0B1030] p-8 text-white lg:flex">
            {/* Background effects */}
            <div className="absolute -left-20 top-32 size-72 rounded-full bg-violet-600/20 blur-[100px]" />

            <div className="absolute bottom-10 right-0 size-72 rounded-full bg-blue-500/20 blur-[100px]" />

            {/* Logo */}
            <div className="relative z-10">
                <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-blue-400">C</span>
                    <span className="text-lg font-semibold">cirvo</span>
                </div>
            </div>

            {/* Main Illustration */}
            <div className="relative z-10 flex flex-1 items-center justify-center">
                <div className="relative flex size-64 items-center justify-center">
                    <div className="absolute inset-0 rounded-full bg-blue-500/10 blur-3xl" />

                    <span className="bg-gradient-to-br from-violet-500 via-blue-500 to-cyan-400 bg-clip-text text-[230px] font-bold leading-none text-transparent">
                        C
                    </span>
                </div>
            </div>

            {/* Bottom Content */}
            <div className="relative z-10 max-w-md space-y-4">
                <h2 className="text-lg font-semibold leading-relaxed">
                    We stopped chasing attendance sheets. The report is ready before
                    the session ends.
                </h2>

                <p className="text-sm text-gray-400">
                    More focus, progress, and better teamwork.
                </p>
            </div>
        </aside>
    );
}