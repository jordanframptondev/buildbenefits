import type { Metadata } from "next";
import { BusinessDetails } from "@/components/BusinessDetails";
import { ContourLines } from "@/components/ContourLines";
import { ContactDialog } from "@/components/ContactDialog";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Lockup } from "@/components/Lockup";
import { NoBreak } from "@/components/NoBreak";
import { Reveal } from "@/components/Reveal";
import { Tagline } from "@/components/Tagline";
import { contact, services, site, statement } from "@/content";
import { mailto, opensContact } from "@/lib/contact";
import styles from "./page.module.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <BusinessDetails />
      <Header />
      <main id="top" className={styles.main}>
        <Hero />

        <section className={`band ${styles.statement}`}>
          <ContourLines className={styles.lines} />
          <div className="wrap">
            {statement.map((paragraph) => (
              <Reveal key={paragraph} className={styles.claim}>
                <NoBreak>{paragraph}</NoBreak>
              </Reveal>
            ))}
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

        <section id="contact" className={styles.contact}>
          <div className={styles.texture}>
            <ContourLines className={styles.lines} />
          </div>
          <div className="wrap">
            <Reveal as="h2" className={styles.heading}>
              {contact.heading}
            </Reveal>
            <Reveal className={styles.contactIntro}>
              <NoBreak>{contact.intro}</NoBreak>
            </Reveal>
            <a className={`button ${styles.start}`} href={mailto} {...opensContact}>
              {contact.startLabel}
            </a>
          </div>
        </section>
      </main>
      <footer className={`wrap ${styles.footer}`}>
        <Lockup className={styles.footerLogo} />
        <Tagline />
        <p>{site.status}</p>
      </footer>
      <ContactDialog />
    </>
  );
}
