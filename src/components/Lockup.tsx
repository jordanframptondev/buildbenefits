import { LOCKUPS } from "./logo-paths";

/** Symbol beside the name. `onIce` is for icy blue backgrounds, where the tile and BENEFITS would vanish. */
export function Lockup({ onIce = false, className }: { onIce?: boolean; className?: string }) {
  const { viewBox, paths } = onIce ? LOCKUPS.ice : LOCKUPS.color;
  return (
    <svg className={className} viewBox={viewBox} role="img" aria-label="Build Benefits">
      {"tile" in paths && <path fill="var(--ice)" d={paths.tile} />}
      <path fill="var(--white)" d={paths.front} />
      <path fill="var(--slate)" d={paths.back} />
      <path fill="var(--ink)" d={paths.build} />
      <path fill={onIce ? "var(--ink)" : "var(--ice)"} d={paths.benefits} />
    </svg>
  );
}
