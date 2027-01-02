import type { Metadata } from "next";
import { COLORS, contrast } from "@/brand-colors";
import { ContourLines } from "@/components/ContourLines";
import { Lockup } from "@/components/Lockup";
import { SYMBOL } from "@/components/logo-paths";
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
  { id: "color", name: "Full color", on: "white" },
  { id: "ice", name: "On icy blue", on: "ice" },
  { id: "ink", name: "All navy", on: "white" },
  { id: "white", name: "All white", on: "ink" },
];
const colors = [
  { name: "Navy", hex: COLORS.ink, use: "Headlines, buttons and the darkest bands", dark: true },
  { name: "Icy blue", hex: COLORS.ice, use: "Bands and the logo tile. Never text on white", dark: false },
  { name: "Charcoal", hex: COLORS.charcoal, use: "Reading text", dark: true },
  { name: "Slate", hex: COLORS.slate, use: "The back B and small labels on white", dark: true },
  { name: "Pale", hex: COLORS.pale, use: "Light bands", dark: false },
  { name: "White", hex: COLORS.white, use: "Page background, the front B and text on Navy", dark: false },
];
const pairs = [
  { text: COLORS.ink, on: COLORS.white, name: "Navy on White" },
  { text: COLORS.ink, on: COLORS.ice, name: "Navy on Icy blue" },
  { text: COLORS.ice, on: COLORS.ink, name: "Icy blue on Navy" },
  { text: COLORS.charcoal, on: COLORS.ice, name: "Charcoal on Icy blue" },
  { text: COLORS.slate, on: COLORS.white, name: "Slate on White" },
];
const donts = [
  "Don’t change the colors or add new ones to the logo.",
  "Don’t stretch, tilt or outline it.",
  "Don’t add shadows, gradients or textures.",
  "Don’t put the full color logo on Icy blue, where BENEFITS disappears. Use the version made for it.",
  "Don’t retype the name in another font.",
];
const voice = [
  { say: "You pay the claims, but you can’t see where the waste is.", not: "Many organizations experience suboptimal cost visibility." },
  { say: "We customize plan documents and build around your people.", not: "We empower teams with tailored solutions." },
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

/** The symbol on its tile. */
function Tile() {
  return (
    <>
      <path fill="var(--ice)" d={SYMBOL.paths.tile} />
      <path fill="var(--white)" d={SYMBOL.paths.front} />
      <path fill="var(--slate)" d={SYMBOL.paths.back} />
    </>
  );
}

export default function Brand() {
  return (
    <main className={styles.main}>
      <header className={`wrap ${styles.top}`}>
        <Lockup className={styles.logo} />
        <h1>Brand guide</h1>
        <p>How Build Benefits looks and sounds. Use it for the website, documents, slides and anything printed.</p>
      </header>

      <section className="band" id="logo">
        <div className="wrap">
          <h2>Logo</h2>
          <p className={styles.lead}>
            Two Bs, woven together on an icy blue tile, beside BUILD BENEFITS in capitals and the tagline.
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
                      <div className={styles.sample} data-on={version.on} data-ratio={layout.ratio}>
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
                <svg viewBox="-60 -60 483 483" aria-hidden="true">
                  <path d="M-58-58h479v479H-58z" className={styles.guide} />
                  <Tile />
                </svg>
              </div>
            </div>
            <div>
              <h3>Smallest size</h3>
              <p>On screen, 100 pixels wide with the name or 24 pixels for the symbol. In print, 1 inch or a quarter inch.</p>
              <div className={styles.smallest}>
                <Lockup className={styles.min} />
                <svg className={styles.minSymbol} viewBox={SYMBOL.viewBox} aria-hidden="true">
                  <Tile />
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

      <section className="band" id="colors">
        <div className="wrap">
          <h2>Colors</h2>
          <p className={styles.lead}>Navy and white do most of the work. Icy blue is the color people should remember.</p>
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
            These pairs all pass the 4.5 to 1 accessibility minimum. Icy blue on white is only{" "}
            {contrast(COLORS.ice, COLORS.white).toFixed(1)} to 1, so never use it for words.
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

      <section className="band" id="type">
        <div className="wrap">
          <h2>Type</h2>
          <p className={styles.lead}>
            Montserrat for everything. It is the closest free match to the logo’s lettering. Get it from Google Fonts. In email and Office documents, use Arial if it isn’t
            installed.
          </p>
          <dl className={styles.type}>
            <div>
              <dt>Headline. Extra bold, tight spacing</dt>
              <dd className={styles.display}>Think Differently about Health Insurance Benefits</dd>
            </div>
            <div>
              <dt>Statement. Semibold</dt>
              <dd className={styles.statement}>The plan design, operating systems, plan documents and claims data become yours.</dd>
            </div>
            <div>
              <dt>Reading text. Regular, 18 pixels</dt>
              <dd>
                We customize plan documents and build around your people, allowing you to attract top talent. Keep lines
                under about 70 characters.
              </dd>
            </div>
            <div>
              <dt>Label. Semibold, Slate</dt>
              <dd className={styles.label}>Status quo</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="band" id="style">
        <div className="wrap">
          <h2>Style</h2>
          <div className={styles.styleGrid}>
            <div>
              <div className={styles.demo} data-kind="bands" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <h3>Flat bands</h3>
              <p>Give each idea its own band across the whole page. One color per band.</p>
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
              <p>Navy, with a few plain words. They lift a little under the pointer. Add an icon only when it helps, like the envelope for email.</p>
            </div>
          </div>
          <p className={styles.note}>
            Movement is slow and soft. Text and logos arrive once, and the lines drift gently with scrolling. If someone has
            asked their device to reduce motion, nothing moves.
          </p>
        </div>
      </section>

      <section className="band" id="voice">
        <div className="wrap">
          <h2>Voice</h2>
          <p className={styles.lead}>
            Talk to the employer as “you”. Name the problem they have, then say how we help. Be exact. Say where a
            savings figure comes from, and never promise anyone the same result.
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
