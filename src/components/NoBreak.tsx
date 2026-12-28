import { Fragment } from "react";

/** Keeps hyphenated terms such as "self-funded" on one line. */
export function NoBreak({ children }: { children: string }) {
  return children.split(/(\S*\w-\w\S*)/).map((part, i) =>
    i % 2 ? (
      <span key={i} style={{ whiteSpace: "nowrap" }}>
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
