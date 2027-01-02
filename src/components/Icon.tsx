const PATHS = {
  mail: "M3 5.5H21V18.5H3ZM3 6L12 13L21 6",
  copy: "M8.5 8.5H20.5V20.5H8.5ZM15.5 8.5V3.5H3.5V15.5H8.5",
  check: "M4.5 12.5L9.5 17.5L19.5 7",
  close: "M5 5L19 19M19 5L5 19",
  send: "M21 3L14.5 21L10.5 13.5L3 9.5ZM21 3L10.5 13.5",
};

/** Small line icons, with square ends like the logo's letters. */
export function Icon({ name, size = 20 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg data-icon={name} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
