import { LOCKUP, MARK } from "./logo-paths";

/** Symbol beside the name. `reversed` is for dark backgrounds. */
export function Lockup({ reversed = false, className }: { reversed?: boolean; className?: string }) {
  const main = reversed ? "var(--white)" : "var(--ink)";
  return (
    <svg
      className={className}
      viewBox={`0 0 ${LOCKUP.width} ${LOCKUP.height}`}
      role="img"
      aria-label="Build Benefits"
    >
      <path fill={main} d={MARK.front} />
      <path fill="var(--aqua)" d={MARK.back} />
      <path fill={main} d={LOCKUP.name} />
    </svg>
  );
}
