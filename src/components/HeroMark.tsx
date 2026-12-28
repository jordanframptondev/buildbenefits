import styles from "./HeroMark.module.css";

const B = "M0 6H7.2a3 3 0 0 1 0 6H0V0H6.6a3 3 0 0 1 0 6H5";
const OFFSET = "translate(4.8 3)";

/**
 * The symbol, drawn on by CSS when the page loads. It uses strokes so they can be drawn;
 * masks cut the gaps where one B passes under the other. Logo files use solid shapes instead.
 */
export function HeroMark({ className }: { className?: string }) {
  return (
    <svg className={`${styles.mark} ${className ?? ""}`} viewBox="-1.2 -1.2 17.4 17.4" aria-hidden="true">
      <defs>
        <clipPath id="mark-front-crossings">
          <path d="M2.4 10.2h4.8v3.6H2.4z" />
        </clipPath>
        <clipPath id="mark-back-crossings">
          <path d="M2.4 4.2h4.8v3.6H2.4zM6.6 .6h5.4v4.8H6.6zM7.2 6.6h5.4v4.8H7.2z" />
        </clipPath>
        <mask id="mark-front" maskUnits="userSpaceOnUse" x="-3" y="-3" width="24" height="24">
          <path fill="#fff" d="M-3-3h24v24H-3z" />
          <g clipPath="url(#mark-front-crossings)">
            <path d={B} transform={OFFSET} fill="none" stroke="#000" strokeWidth="3.6" />
          </g>
        </mask>
        <mask id="mark-back" maskUnits="userSpaceOnUse" x="-3" y="-3" width="24" height="24">
          <path fill="#fff" d="M-3-3h24v24H-3z" />
          <g clipPath="url(#mark-back-crossings)">
            <path d={B} fill="none" stroke="#000" strokeWidth="3.6" />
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
