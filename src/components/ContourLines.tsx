"use client";

import { useEffect, useRef } from "react";
import { contour } from "@/lib/contour";

const LINES = 11;
/** `spread` runs 0 to 1: how far the panel has travelled through the screen. */
const line = (index: number, spread: number) => contour(0.1 + index * (0.34 + 0.62 * spread));

/** Outlines of the B that ease apart as their parent panel scrolls past. */
export function ContourLines({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    const panel = svg?.parentElement;
    if (!svg || !panel) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paths = Array.from(svg.children);

    const target = () => {
      if (motion.matches) return 0.5;
      const { top, height } = panel.getBoundingClientRect();
      return Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + height)));
    };
    let current = 0.5;
    let frame = 0;
    const draw = () => {
      const goal = target();
      current += (goal - current) * 0.09;
      if (Math.abs(goal - current) < 0.0005) current = goal;
      paths.forEach((path, i) => path.setAttribute("d", line(i, current)));
      frame = current === goal ? 0 : requestAnimationFrame(draw);
    };
    const wake = () => {
      if (!frame && current !== target()) frame = requestAnimationFrame(draw);
    };

    current = target();
    paths.forEach((path, i) => path.setAttribute("d", line(i, current)));
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    motion.addEventListener("change", wake);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      motion.removeEventListener("change", wake);
    };
  }, []);

  return (
    <svg ref={ref} className={className} viewBox="-10.2 -8 28 28" aria-hidden="true" data-contour>
      {Array.from({ length: LINES }, (_, i) => (
        <path key={i} d={line(i, 0.5)} />
      ))}
    </svg>
  );
}
