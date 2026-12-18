/**
 * The five full-width horizontal grid lines drawn behind both Reports charts
 * (Figma: y = 10/60/110/160/210 of the 220px chart frame, full 500px width,
 * `#1b1f4a`). Rendered manually because a recharts `CartesianGrid` would inset
 * the lines to the plot area instead of spanning the whole frame.
 */
const GRID_LINE_TOPS = [10, 60, 110, 160, 210];

export function ChartGridLines() {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0">
            {GRID_LINE_TOPS.map((top) => (
                <span
                    key={top}
                    className="absolute inset-x-0 h-px bg-[#1b1f4a]"
                    style={{ top }}
                />
            ))}
        </div>
    );
}
