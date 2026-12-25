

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
