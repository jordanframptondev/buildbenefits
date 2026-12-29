// Generates every Build Benefits logo asset from geometry. Run: npm run logos
// It follows the client's own artwork: two Bs on an icy blue tile, BUILD over BENEFITS, and the tagline.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import opentype from "opentype.js";
import sharp from "sharp";
import { COLORS } from "../src/brand-colors.ts";
import { site } from "../src/content.ts";

const require = createRequire(import.meta.url);
const paper = require("paper/dist/paper-core");
paper.setup(new paper.Size(100, 100));

const { ink: INK, ice: ICE, charcoal: CHARCOAL, slate: SLATE, white: WHITE } = COLORS;

const round = (n) => Number(n.toFixed(3));

// ---- The mark ----
// Measured from the artwork on a grid where each bowl's centre line has a radius of 3.
const UPPER = 4.98; // where the upper bowl starts
const LOWER = 5.5; // where the lower bowl starts
const OFFSET = [4.27, 3.61]; // from the front B to the back B
const STROKE = 0.92; // half the stroke
const GAP = 0.6;

/** Outer edge of a B whose centre line is pushed out by `d`. */
function outer(d) {
  const r = 3 + d;
  const [x1, y1, x2, y2] = [UPPER, 3, LOWER, 9];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const h = Math.sqrt(r * r - (length * length) / 4);
  const wx = (x1 + x2) / 2 + (h * (y2 - y1)) / length;
  const wy = (y1 + y2) / 2 - (h * (x2 - x1)) / length;
  return `M${-d} ${-d}H${x1}A${r} ${r} 0 0 1 ${wx} ${wy}A${r} ${r} 0 0 1 ${x2} ${12 + d}H${-d}Z`;
}

/** The two counters, inset by `d` from the centre line. */
function counters(d) {
  const r = 3 - d;
  return [
    `M${d} ${d}H${UPPER}A${r} ${r} 0 0 1 ${UPPER} ${6 - d}H${d}Z`,
    `M${d} ${6 + d}H${LOWER}A${r} ${r} 0 0 1 ${LOWER} ${12 - d}H${d}Z`,
  ];
}

const shape = (d) => new paper.CompoundPath(d);
const letter = (d) => counters(d).reduce((b, c) => b.subtract(shape(c)), shape(outer(d)));
const moved = (item) => {
  item.translate(new paper.Point(...OFFSET));
  return item;
};

// The back B passes over the front one only where its stem crosses the front B's foot. Each box ends
// where the other letter's edge does, so it leaves no notches.
const box = (x1, y1, x2, y2) => new paper.Path.Rectangle(new paper.Point(x1, y1), new paper.Point(x2, y2));
const EDGE = STROKE + GAP;
const front = letter(STROKE).subtract(moved(letter(EDGE)).intersect(box(2, 10, OFFSET[0] + EDGE, 14)));
const back = moved(letter(STROKE)).subtract(letter(EDGE).subtract(box(2, 12 - EDGE, OFFSET[0] + STROKE, 14)));

// 16px version: same idea, wider gaps and only the crossing that matters at that size.
const smallFront = letter(STROKE);
const smallBack = moved(shape(outer(STROKE)))
  .subtract(moved(shape(counters(STROKE)[1])))
  .subtract(shape(outer(STROKE + 1.05)));

const data = (item) =>
  item.pathData.replace(/-?\d*\.?\d+(?:e-?\d+)?/g, (n) => String(round(Number(n))));

/** The two Bs as parts, `height` tall, centred on x with their top edge at y. */
function mark(x, y, height, [a, b] = [front, back]) {
  const scale = height / (12 + OFFSET[1] + STROKE * 2);
  const width = (OFFSET[0] + LOWER + 3 + STROKE * 2) * scale;
  return [a, b].map((item, i) => {
    const copy = item.clone();
    copy.scale(scale, new paper.Point(-STROKE, -STROKE));
    copy.translate(new paper.Point(x - width / 2 + STROKE, y + STROKE));
    const { left, top, right, bottom } = copy.bounds;
    return { role: i ? "back" : "front", d: data(copy), box: [left, top, right, bottom] };
  });
}

// ---- The words ----
async function load(name) {
  const file = await readFile(`node_modules/@fontsource/montserrat/files/montserrat-latin-${name}.woff`);
  return opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
}
const FONTS = {
  build: await load("700-normal"),
  benefits: await load("600-normal"),
  lead: await load("700-normal"),
  close: await load("600-italic"),
};

/** One line of capitals `cap` tall, letter-spaced to fill `width` exactly from x. */
function words(role, line, x, baseline, cap, width) {
  const font = FONTS[role];
  const size = (cap * font.unitsPerEm) / font.tables.os2.sCapHeight;
  const plain = font.getPath(line, 0, 0, size).getBoundingBox();
  const letterSpacing = (width - (plain.x2 - plain.x1)) / size / (line.length - 1);
  const path = font.getPath(line, x - plain.x1, baseline, size, { letterSpacing });
  const { x1, y1, x2, y2 } = path.getBoundingBox();
  return { role, d: path.toPathData(2), box: [x1, y1, x2, y2] };
}
const block = (role, x, y, w, h) => ({ role, d: `M${x} ${y}h${w}v${h}h${-w}z`, box: [x, y, x + w, y + h] });

// Sizes below are the artwork's own pixels.
const [LEAD, CLOSE] = site.tagline.map((line) => line.toUpperCase());
const LAYOUTS = {
  symbol: [block("tile", 0, 0, 363, 363), ...mark(181.5, 47.5, 268)],
  horizontal: [
    block("tile", 0, 0, 363, 363),
    ...mark(181.5, 47.5, 268),
    words("build", "BUILD", 436, 143, 142, 606),
    words("benefits", "BENEFITS", 436, 258, 84, 606),
    block("rule", 436, 288, 606, 4),
    words("lead", LEAD, 436, 332, 21, 606),
    words("close", CLOSE, 517, 363, 19, 444),
  ],
  stacked: [
    block("tile", 0, 0, 415, 323),
    ...mark(207.5, 40, 243),
    block("rule", 0, 323, 415, 4),
    words("build", "BUILD", 0, 445, 96, 415),
    words("benefits", "BENEFITS", 0, 523, 56, 415),
    block("rule", 0, 544, 415, 3),
    words("lead", LEAD, 0, 586, 15, 415),
    words("close", CLOSE, 44, 612, 14, 327),
  ],
};
// The website sets the tagline as text, so its versions stop at the name.
const LOCKUPS = {
  color: [
    block("tile", 0, 0, 256, 256),
    ...mark(128, 33.5, 189),
    words("build", "BUILD", 308, 142, 142, 606),
    words("benefits", "BENEFITS", 308, 255, 84, 606),
  ],
  ice: [
    ...mark(107, 0, 256),
    words("build", "BUILD", 274, 142, 142, 606),
    words("benefits", "BENEFITS", 274, 255, 84, 606),
  ],
};
const only = (color) => ({ front: color, back: color, build: color, benefits: color, rule: color, lead: color, close: color });
// A part with no color is left out.
const VERSIONS = {
  color: { tile: ICE, front: WHITE, back: SLATE, build: INK, benefits: ICE, rule: SLATE, lead: CHARCOAL, close: SLATE },
  ice: { ...only(INK), front: WHITE, back: SLATE, rule: SLATE, lead: CHARCOAL, close: CHARCOAL },
  ink: only(INK),
  white: only(WHITE),
};

/** The area that `parts` cover: x, y, width, height. */
function bounds(parts) {
  const edge = (i, pick) => pick(...parts.map(({ box }) => box[i]));
  const [x, y] = [edge(0, Math.min), edge(1, Math.min)];
  return [x, y, edge(2, Math.max) - x, edge(3, Math.max) - y].map(round);
}

function svg(layout, fills, { pad = 0, bg = "" } = {}) {
  const parts = layout.filter(({ role }) => fills[role]);
  const [x, y, w, h] = bounds(parts);
  const view = [x - pad, y - pad, w + pad * 2, h + pad * 2].map(round);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(" ")}">` +
    `<title>Build Benefits</title>` +
    (bg ? `<path fill="${bg}" d="M${view[0]} ${view[1]}h${view[2]}v${view[3]}h${-view[2]}z"/>` : "") +
    parts.map(({ role, d }) => `<path fill="${fills[role]}" d="${d}"/>`).join("") +
    `</svg>\n`
  );
}

/** Rasterises at the target size, so edges stay crisp. */
function png(source, width) {
  const viewWidth = Number(source.match(/viewBox="\S+ \S+ (\S+)/)[1]);
  return sharp(Buffer.from(source), { density: Math.min(20000, (72 * width) / viewWidth) })
    .resize({ width })
    .png()
    .toBuffer();
}

function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, file }, i) => {
    const at = 6 + i * 16;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(file.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += file.length;
  });
  return Buffer.concat([head, ...images.map(({ file }) => file)]);
}

await mkdir("public/logo", { recursive: true });
for (const [name, layout] of Object.entries(LAYOUTS)) {
  for (const [color, fills] of Object.entries(VERSIONS)) {
    const source = svg(layout, fills);
    await writeFile(`public/logo/${name}-${color}.svg`, source);
    await writeFile(`public/logo/${name}-${color}.png`, await png(source, name === "symbol" ? 2048 : 3000));
  }
}

const symbol = svg(LAYOUTS.symbol, VERSIONS.color);
const small = svg([LAYOUTS.symbol[0], ...mark(181.5, 32, 300, [smallFront, smallBack])], VERSIONS.color);
await writeFile("src/app/icon.png", await png(symbol, 512));
await writeFile(
  "src/app/favicon.ico",
  ico([
    { size: 16, file: await png(small, 16) },
    { size: 32, file: await png(symbol, 32) },
    { size: 48, file: await png(symbol, 48) },
  ]),
);
// iPhones round the corners themselves, so the tile fills the whole icon.
await writeFile("src/app/apple-icon.png", await png(symbol, 180));
await writeFile(
  "src/app/opengraph-image.png",
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: ICE } })
    .composite([{ input: await png(svg(LAYOUTS.horizontal, VERSIONS.ice), 800) }])
    .png()
    .toBuffer(),
);
await writeFile("src/app/opengraph-image.alt.txt", `Build Benefits. ${site.tagline.join(" ")}`);

const forSite = (layout) => ({
  viewBox: bounds(layout).join(" "),
  paths: Object.fromEntries(layout.map(({ role, d }) => [role, d])),
});
await writeFile(
  "src/components/logo-paths.ts",
  `// Generated by scripts/build-logo.mjs. Do not edit by hand.\n` +
    `export const SYMBOL = ${JSON.stringify(forSite(LAYOUTS.symbol), null, 2)} as const;\n` +
    `export const LOCKUPS = ${JSON.stringify({ color: forSite(LOCKUPS.color), ice: forSite(LOCKUPS.ice) }, null, 2)} as const;\n`,
);
console.log("Logo files written to public/logo and src/app");
