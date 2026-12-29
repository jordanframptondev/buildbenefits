"use client";

import { useEffect, useState } from "react";
import { site } from "@/content";
import { Lockup } from "./Lockup";
import { Tagline } from "./Tagline";
import styles from "./Header.module.css";

/** top: hero button on screen. cta: header carries the button. end: contact section reached. */
type State = "top" | "cta" | "end";

export function Header() {
  const [state, setState] = useState<State>("top");

  useEffect(() => {
    const button = document.getElementById("hero-cta");
    const contact = document.getElementById("contact");
    if (!button || !contact) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      // The slim height, not the current one: the header shrinks when this flips, which would flip it back.
      const slim = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-slim"));
      const covered = button.getBoundingClientRect().bottom < slim;
      const arrived = contact.getBoundingClientRect().top < innerHeight * 0.6;
      setState(!covered ? "top" : arrived ? "end" : "cta");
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

  return (
    <header className={styles.header} data-state={state}>
      <div className={`wrap ${styles.row}`}>
        <a href="#top" className={styles.home}>
          <Lockup onIce className={styles.logo} />
        </a>
        <Tagline className={styles.tagline} />
        <div className={styles.swap}>
          <p className={styles.status}>{site.status}</p>
          <a className={`button ${styles.contact}`} href="#contact">
            {site.contactLabel}
          </a>
        </div>
      </div>
    </header>
  );
}
