import { ContourLines } from "@/components/ContourLines";
import { Header } from "@/components/Header";
import { HeroMark } from "@/components/HeroMark";
import { Lockup } from "@/components/Lockup";
import { NoBreak } from "@/components/NoBreak";
import { Reveal } from "@/components/Reveal";
import { Tagline } from "@/components/Tagline";
import { contact, hero, services, site, statement } from "@/content";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <Header />
      <main id="top" className={styles.main}>
        <section className={`band ${styles.hero}`}>
          <div className={styles.say}>
            <h1 className={styles.headline}>
              {hero.headline.map((line) => (
                <span key={line}>
                  <span>{line} </span>
                </span>
              ))}
            </h1>
            <p className={styles.subhead}>
              {hero.subhead.map(({ text, stress }) => (stress ? <em key={text}>{text}</em> : text))}
            </p>
            <p className={styles.intro}>
              <NoBreak>{hero.intro}</NoBreak>
            </p>
            <a id="hero-cta" className={`button ${styles.cta}`} href="#contact">
              {site.contactLabel}
            </a>
          </div>
          <div className={styles.tile}>
            <HeroMark className={styles.mark} />
            <Tagline className={styles.heroTagline} />
          </div>
        </section>

        <section className={`band ${styles.statement}`}>
          <ContourLines className={styles.lines} />
          <div className="wrap">
            <Reveal className={styles.claim}>
              <NoBreak>{statement}</NoBreak>
            </Reveal>
          </div>
        </section>

        <section className={`band ${styles.services}`}>
          <div className="wrap">
            <Reveal as="h2" className={styles.heading}>
              {services.heading}
            </Reveal>
            {/* On wide screens the first row's labels double as column headings. */}
            <ul className={styles.rows}>
              {services.items.map(({ name, problem, help }) => (
                <Reveal as="li" key={name}>
                  <h3>
                    <NoBreak>{name}</NoBreak>
                  </h3>
                  <p>
                    <b>{services.problemLabel}</b> <NoBreak>{problem}</NoBreak>
                  </p>
                  <p>
                    <b>{services.helpLabel}</b> <NoBreak>{help}</NoBreak>
                  </p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        <section id="contact" className={`band ${styles.contact}`}>
          <ContourLines className={styles.lines} />
          <div className="wrap">
            <Reveal as="h2" className={styles.heading}>
              {contact.heading}
            </Reveal>
            <Reveal className={styles.contactIntro}>
              <NoBreak>{contact.intro}</NoBreak>
            </Reveal>
            <a
              className={`button ${styles.email}`}
              href={`mailto:${contact.email}?subject=${encodeURIComponent(contact.subject)}`}
            >
              {contact.emailLabel}
            </a>
          </div>
        </section>
      </main>
      <footer className={`wrap ${styles.footer}`}>
        <Lockup className={styles.footerLogo} />
        <Tagline />
        <p>{site.status}</p>
      </footer>
    </>
  );
}
