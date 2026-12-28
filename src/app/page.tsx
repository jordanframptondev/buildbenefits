import { ContourLines } from "@/components/ContourLines";
import { CopyEmail } from "@/components/CopyEmail";
import { Header } from "@/components/Header";
import { HeroMark } from "@/components/HeroMark";
import { Lockup } from "@/components/Lockup";
import { NoBreak } from "@/components/NoBreak";
import { Reveal } from "@/components/Reveal";
import { contact, hero, services, site, statement } from "@/content";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <Header />
      <main id="top" className={styles.main}>
        <section className={`panel ${styles.hero}`}>
          <div className={`wrap ${styles.heroGrid}`}>
            <div className={styles.say}>
              <h1 className={styles.headline}>
                {hero.headline.map((line) => (
                  <span key={line}>
                    <span>{line} </span>
                  </span>
                ))}
              </h1>
              <p className={styles.intro}>
                <NoBreak>{hero.intro}</NoBreak>
              </p>
              <a id="hero-cta" className={`button ${styles.cta}`} href="#contact">
                {site.contactLabel}
              </a>
            </div>
            <HeroMark className={styles.mark} />
          </div>
        </section>

        <section className={`panel ${styles.statement}`}>
          <ContourLines className={styles.lines} />
          <div className="wrap">
            <Reveal className={styles.claim}>
              <NoBreak>{statement}</NoBreak>
            </Reveal>
          </div>
        </section>

        <section className={`panel ${styles.services}`}>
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

        <section id="contact" className={`panel ${styles.contact}`}>
          <ContourLines className={styles.lines} />
          <div className="wrap">
            <Reveal as="h2" className={styles.heading}>
              {contact.heading}
            </Reveal>
            <Reveal className={styles.contactIntro}>
              <NoBreak>{contact.intro}</NoBreak>
            </Reveal>
            <CopyEmail email={contact.email} subject={contact.subject} />
            <footer className={styles.footer}>
              <Lockup reversed className={styles.footerLogo} />
              <p>
                <NoBreak>{site.tagline}</NoBreak>
              </p>
            </footer>
          </div>
        </section>
      </main>
    </>
  );
}
