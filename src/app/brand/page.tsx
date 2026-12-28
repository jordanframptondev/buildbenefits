import type { Metadata } from "next";
import { COLORS, contrast } from "@/brand-colors";
import { ContourLines } from "@/components/ContourLines";
import { Lockup } from "@/components/Lockup";
import { MARK, MARK_VIEWBOX } from "@/components/logo-paths";
import styles from "./brand.module.css";

export const metadata: Metadata = {
  title: "Brand guide | Build Benefits",
  description: "Logo, colors, type, style and voice for Build Benefits.",
  robots: { index: false, follow: false },
};

const layouts = [
  { id: "horizontal", name: "Beside the name", use: "The main logo. Use it wherever there is room.", ratio: "wide" },
  { id: "stacked", name: "Above the name", use: "For narrow or centered spaces.", ratio: "tall" },
  { id: "symbol", name: "Symbol only", use: "For small spaces where the name is already nearby.", ratio: "tall" },
];
const versions = [
  { id: "color", name: "Full color", dark: false },
  { id: "reversed", name: "Reversed", dark: true },
  { id: "ink", name: "All navy", dark: false },
  { id: "white", name: "All white", dark: true },
];
const colors = [
  { name: "Ink", hex: COLORS.ink, use: "Text, buttons and the darkest panels", dark: true },
  { name: "Aqua", hex: COLORS.aqua, use: "Panels and the second B. Never text on white", dark: false },
  { name: "Light aqua", hex: COLORS.aquaLight, use: "Links and icons on Ink", dark: false },
  { name: "Deep aqua", hex: COLORS.aquaDeep, use: "Small labels and button hover", dark: true },
  { name: "Slate", hex: COLORS.slate, use: "Secondary text", dark: true },
  { name: "Pale", hex: COLORS.pale, use: "Light panels", dark: false },
  { name: "White", hex: COLORS.white, use: "Page background and text on Ink", dark: false },
];
const pairs = [
  { text: COLORS.ink, on: COLORS.white, name: "Ink on White" },
  { text: COLORS.ink, on: COLORS.aqua, name: "Ink on Aqua" },
  { text: COLORS.aquaLight, on: COLORS.ink, name: "Light aqua on Ink" },
  { text: COLORS.slate, on: COLORS.pale, name: "Slate on Pale" },
  { text: COLORS.aquaDeep, on: COLORS.pale, name: "Deep aqua on Pale" },
];
const donts = [
  "Don’t change the colors or add new ones to the logo.",
  "Don’t stretch, tilt or outline it.",
  "Don’t add shadows, gradients or textures.",
  "Don’t put the full color logo on Aqua or on a busy photo. Use all navy or all white.",
  "Don’t retype the name in another font.",
];
const voice = [
  { say: "You pay the claims, but you can’t see where the waste is.", not: "Many organizations experience suboptimal cost visibility." },
  { say: "We train your people to adjudicate claims in-house.", not: "We empower teams with best-in-class solutions." },
  { say: "We recommend where to reduce premiums.", not: "We’ll cut your premiums by 30%." },
];
const terms = [
  "Self-funded health plan",
  "Self-administered",
  "Schedule of benefits",
  "Summary plan description",
  "Direct-to-provider contracting",
  "Claims adjudication",
  "Fiduciary compliance",
  "ERISA",
];

export default function Brand() {
  return (
    <main className={styles.main}>
      <header className={`wrap ${styles.top}`}>
        <Lockup className={styles.logo} />
        <h1>Brand guide</h1>
        <p>How Build Benefits looks and sounds. Use it for the website, documents, slides and anything printed.</p>
      </header>

      <section className="panel" id="logo">
        <div className="wrap">
          <h2>Logo</h2>
          <p className={styles.lead}>
            Two Bs, woven together: the employer and the plan. The shapes are solid, the strokes are heavy and every gap
            is the same width.
          </p>
          {layouts.map((layout) => (
            <div key={layout.id} className={styles.layout}>
              <div className={styles.about}>
                <h3>{layout.name}</h3>
                <p>{layout.use}</p>
              </div>
              <ul className={styles.versions}>
                {versions.map((version) => {
                  const file = `/logo/${layout.id}-${version.id}`;
                  return (
                    <li key={version.id}>
                      <div className={styles.sample} data-dark={version.dark} data-ratio={layout.ratio}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- plain SVG, nothing to optimise */}
                        <img src={`${file}.svg`} alt={`${layout.name}, ${version.name.toLowerCase()}`} />
                      </div>
                      <p>{version.name}</p>
                      <p className={styles.files}>
                        <a href={`${file}.svg`} download aria-label={`Download ${layout.name}, ${version.name}, SVG`}>
                          SVG
                        </a>
                        <a href={`${file}.png`} download aria-label={`Download ${layout.name}, ${version.name}, PNG`}>
                          PNG
                        </a>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <p className={styles.note}>
            Use SVG for websites and print, and PNG for email, slides and documents. All have transparent backgrounds.
          </p>

          <div className={styles.rules}>
            <div>
              <h3>Clear space</h3>
              <p>Keep a margin around the logo at least twice as wide as the B’s upright stroke.</p>
              <div className={styles.clear}>
                <svg viewBox="-4.8 -4.8 27 27" aria-hidden="true">
                  <path d="M-4.7-4.7h26.8v26.8H-4.7z" className={styles.guide} />
                  <path d="M0 0h17.4v17.4H0z" className={styles.guide} />
                  <path fill="var(--ink)" d={MARK.front} />
                  <path fill="var(--aqua)" d={MARK.back} />
                </svg>
              </div>
            </div>
            <div>
              <h3>Smallest size</h3>
              <p>On screen, 100 pixels wide with the name or 24 pixels for the symbol. In print, 1 inch or a quarter inch.</p>
              <div className={styles.smallest}>
                <Lockup className={styles.min} />
                <svg className={styles.minSymbol} viewBox={MARK_VIEWBOX} aria-hidden="true">
                  <path fill="var(--ink)" d={MARK.front} />
                  <path fill="var(--aqua)" d={MARK.back} />
                </svg>
              </div>
            </div>
            <div>
              <h3>What to avoid</h3>
              <ul className={styles.list}>
                {donts.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="panel" id="colors">
        <div className="wrap">
          <h2>Colors</h2>
          <p className={styles.lead}>Navy and white do most of the work. Aqua is the color people should remember.</p>
          <ul className={styles.swatches}>
            {colors.map(({ name, hex, use, dark }) => (
              <li key={hex} style={{ background: hex }} data-dark={dark}>
                <h3>{name}</h3>
                <p data-hex="">{hex}</p>
                <p>{use}</p>
              </li>
            ))}
          </ul>
          <h3 className={styles.sub}>Text that is easy to read</h3>
          <p className={styles.lead}>
            These pairs all pass the 4.5 to 1 accessibility minimum. Aqua on white is only{" "}
            {contrast(COLORS.aqua, COLORS.white).toFixed(1)} to 1, so never use it for words.
          </p>
          <ul className={styles.pairs}>
            {pairs.map(({ text, on, name }) => (
              <li key={name} style={{ color: text, background: on }}>
                <span>{name}</span> <span>{contrast(text, on).toFixed(1)} to 1</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="panel" id="type">
        <div className="wrap">
          <h2>Type</h2>
          <p className={styles.lead}>
            Albert Sans for everything. It is free from Google Fonts. In email and Office documents, use Arial if it isn’t
            installed.
          </p>
          <dl className={styles.type}>
            <div>
              <dt>Headline. Bold, tight spacing</dt>
              <dd className={styles.display}>Build a health plan around your people.</dd>
            </div>
            <div>
              <dt>Statement. Semibold</dt>
              <dd className={styles.statement}>You don’t have to work it out alone.</dd>
            </div>
            <div>
              <dt>Reading text. Regular, 18 pixels</dt>
              <dd>
                We set up the operation and train your people to adjudicate claims in-house. Keep lines under about 70
                characters.
              </dd>
            </div>
            <div>
              <dt>Label. Semibold, Deep aqua</dt>
              <dd className={styles.label}>How we help</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="panel" id="style">
        <div className="wrap">
          <h2>Style</h2>
          <div className={styles.styleGrid}>
            <div>
              <div className={styles.demo} data-kind="panels" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <h3>Rounded panels</h3>
              <p>Group each idea in its own panel, with thin white gaps between them. One color per panel.</p>
            </div>
            <div>
              <div className={styles.demo} data-kind="lines">
                <ContourLines className={styles.lines} />
              </div>
              <h3>B outlines</h3>
              <p>Thin lines that ripple out from the logo. Keep them to one side, fading out before they reach the words.</p>
            </div>
            <div>
              <div className={styles.demo} data-kind="button" aria-hidden="true">
                <span className="button">Contact</span>
              </div>
              <h3>Buttons</h3>
              <p>Navy, with one or two plain words. One main action per page.</p>
            </div>
          </div>
          <p className={styles.note}>
            Movement is slow and soft. Text and logos arrive once, and the lines drift gently with scrolling. If someone has
            asked their device to reduce motion, nothing moves.
          </p>
        </div>
      </section>

      <section className="panel" id="voice">
        <div className="wrap">
          <h2>Voice</h2>
          <p className={styles.lead}>
            Talk to the employer as “you”. Name the problem they have, then say how we help. Be exact, and never promise
            savings.
          </p>
          <ul className={styles.voice}>
            {voice.map(({ say, not }) => (
              <li key={say}>
                <p>
                  <b>Say</b> {say}
                </p>
                <p>
                  <b>Not</b> {not}
                </p>
              </li>
            ))}
          </ul>
          <h3 className={styles.sub}>Terms to use</h3>
          <ul className={styles.terms}>
            {terms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
