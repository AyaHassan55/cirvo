interface SkeletonProps {
    className?: string;
}

/**
 * Shared skeleton block. `animate-pulse` is disabled for reduced-motion users
 * by the global `.motion-guard` rule.
 */
export function Skeleton({ className = "" }: SkeletonProps) {
    return (
        <div
            aria-hidden
            className={`motion-guard animate-pulse rounded-[10px] bg-dashboard-border ${className}`.trim()}
        />
    );
}
