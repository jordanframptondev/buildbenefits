"use client";

import { useEffect, useState } from "react";
import { site } from "@/content";
import { opensContact } from "@/lib/contact";
import { Lockup } from "./Lockup";
import styles from "./Header.module.css";

/** top: hero button on screen. cta: header carries the button from there to the end of the page. */
type State = "top" | "cta";

export function Header() {
  const [state, setState] = useState<State>("top");
  const [slim, setSlim] = useState(false);

  useEffect(() => {
    const button = document.getElementById("hero-cta");
    if (!button) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-slim"));
      const covered = button.getBoundingClientRect().bottom < height;
      setState(covered ? "cta" : "top");
      setSlim(scrollY > 24);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(update);
    };
    queue();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  // Links within the page scroll without adding "#top" and the like to the address, so a refresh doesn't jump back there.
  // Without scripts they still work as ordinary links.
  useEffect(() => {
    const follow = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
      target.scrollIntoView();
      // Move the keyboard's place too, as an ordinary link would.
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", follow);
    return () => document.removeEventListener("click", follow);
  }, []);

  return (
    <header className={styles.header} data-state={state} data-slim={slim}>
      <div className={`wrap ${styles.row}`}>
        <a href="#top" className={styles.home}>
          {/* The full logo, tagline included, gives way to the short one once the page scrolls. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- plain SVG, nothing to optimise */}
          <img className={styles.full} src="/logo/horizontal-color.svg" alt="" width={1042} height={363} />
          <Lockup className={styles.logo} />
        </a>
        <div className={styles.swap}>
          <p className={styles.status}>{site.status}</p>
          <a className={`button ${styles.contact}`} href="#contact" {...opensContact}>
            {site.contactLabel}
          </a>
        </div>
      </div>
    </header>
  );
}
