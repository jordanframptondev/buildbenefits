"use client";

import { useEffect, useRef, type ReactNode, type Ref } from "react";

type Props = { as?: "p" | "h2" | "li"; className?: string; children: ReactNode };

/**
 * Fades its content up the first time it is seen. Styles live in globals.css under [data-reveal],
 * where text that no script picks up appears on its own after a few seconds.
 */
export function Reveal({ as: Tag = "p", className, children }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.dataset.reveal = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.reveal = "shown";
        observer.disconnect();
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref as Ref<never>} className={className} data-reveal="">
      {children}
    </Tag>
  );
}
