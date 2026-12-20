import type { GreetingModel } from "../config/types";

/** "Good evening, Yusuf / Mentor" block shown above the banner. */
export function OverviewGreeting({ eyebrow, title, meta }: GreetingModel) {
    return (
        <div className="flex flex-col">
            <p className="font-pjs text-13 leading-4 text-gray-400">
                {eyebrow}
            </p>
            <div className="flex items-center gap-2.5">
                <h2 className="font-readex text-24 font-medium leading-8 text-gray-950">
                    {title}
                </h2>
                <span className="font-pjs text-14 font-bold leading-5 text-gray-400">
                    {meta}
                </span>
            </div>
        </div>
    );
}
