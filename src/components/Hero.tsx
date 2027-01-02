import { Fragment } from "react";
import { contact, hero } from "@/content";
import { opensContact } from "@/lib/contact";
import styles from "./Hero.module.css";
import { HeroMark } from "./HeroMark";
import { NoBreak } from "./NoBreak";
import { Tagline } from "./Tagline";

/** The headline and the introduction share one background, and the large Bs spill from one into the other. */
export function Hero() {
  return (
    <div className={styles.opening}>
      <section className={`band ${styles.hero}`}>
        <HeroMark className={styles.backdrop} />
        <div className="wrap">
          <Tagline className={styles.tagline} />
          <h1 className={styles.headline}>
            {hero.headline.flat().map((part, i) => (
              <Fragment key={part}>
                <span>
                  <span>{part}</span>
                </span>{" "}
                {i < 3 && <br data-on={i === 1 ? "wide" : "phone"} />}
              </Fragment>
            ))}
          </h1>
          <p className={styles.subhead}>
            {hero.subhead.map(({ text, stress }) => (stress ? <em key={text}>{text}</em> : text))}
          </p>
          <a id="hero-cta" className={`button ${styles.cta}`} href="#contact" {...opensContact}>
            {contact.startLabel}
          </a>
          <p className={styles.note}>{hero.note}</p>
        </div>
      </section>
      <section className={`band ${styles.about}`}>
        <div className={`wrap ${styles.points}`}>
          {hero.intro.map(({ lead, text }) => (
            <p key={text}>
              {lead && (
                <em>
                  <NoBreak>{lead}</NoBreak>
                </em>
              )}
              <NoBreak>{text}</NoBreak>
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
