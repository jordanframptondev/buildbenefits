import styles from "./HeroMark.module.css";

const B = "M0 6H5.5a3 3 0 0 1 0 6H0V0H4.98a3 3 0 0 1 0 6H4";
const OFFSET = "translate(4.27 3.61)";

/**
 * The symbol, drawn on by CSS when the page loads. It uses strokes so they can be drawn;
 * masks cut the gaps where one B passes under the other. Logo files use solid shapes instead.
 */
export function HeroMark({ className }: { className?: string }) {
  return (
    <svg className={`${styles.mark} ${className ?? ""}`} viewBox="-.92 -.92 14.61 17.45" aria-hidden="true">
      <defs>
        {/* The front B passes under only at its foot. */}
        <clipPath id="mark-foot">
          <path d="M2 10H5.79V14H2z" />
        </clipPath>
        <clipPath id="mark-elsewhere">
          <path clipRule="evenodd" d="M-3-3h24v24H-3zM2 10.48H5.19V14H2z" />
        </clipPath>
        <mask id="mark-front" maskUnits="userSpaceOnUse" x="-3" y="-3" width="24" height="24">
          <path fill="#fff" d="M-3-3h24v24H-3z" />
          <g clipPath="url(#mark-foot)">
            <path d={B} transform={OFFSET} fill="none" stroke="#000" strokeWidth="3.04" />
          </g>
        </mask>
        <mask id="mark-back" maskUnits="userSpaceOnUse" x="-3" y="-3" width="24" height="24">
          <path fill="#fff" d="M-3-3h24v24H-3z" />
          <g clipPath="url(#mark-elsewhere)">
            <path d={B} fill="none" stroke="#000" strokeWidth="3.04" />
          </g>
        </mask>
      </defs>
      <g mask="url(#mark-front)">
        <path className={styles.front} pathLength={1} d={B} />
      </g>
      <g mask="url(#mark-back)">
        <path className={styles.back} pathLength={1} d={B} transform={OFFSET} />
      </g>
    </svg>
  );
}
