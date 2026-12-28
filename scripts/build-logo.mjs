// Generates every Build Benefits logo asset from geometry. Run: npm run logos
// The mark is two Bs on a unit grid: 2.4-unit strokes, 0.6-unit gaps, second B offset by (4.8, 3).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import opentype from "opentype.js";
import sharp from "sharp";
import { COLORS } from "../src/brand-colors.ts";

const require = createRequire(import.meta.url);
const paper = require("paper/dist/paper-core");
paper.setup(new paper.Size(100, 100));

const { ink: INK, aqua: AQUA, white: WHITE, pale: PALE } = COLORS;

const round = (n) => Number(n.toFixed(3));

/** Outer edge of a B whose centre line is pushed out by `d`. */
function outer(d) {
  const r = 3 + d;
  const [x1, y1, x2, y2] = [6.6, 3, 7.2, 9];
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
    `M${d} ${d}H6.6A${r} ${r} 0 0 1 6.6 ${6 - d}H${d}Z`,
    `M${d} ${6 + d}H7.2A${r} ${r} 0 0 1 7.2 ${12 - d}H${d}Z`,
  ];
}

const shape = (d) => new paper.CompoundPath(d);
const letter = (d) => counters(d).reduce((b, c) => b.subtract(shape(c)), shape(outer(d)));
const box = (x, y, w, h) => new paper.Path.Rectangle(x, y, w, h);
const moved = (item) => {
  item.translate(new paper.Point(4.8, 3));
  return item;
};

/** Cuts `over`'s stroke, plus the gap, out of `under` inside each crossing. */
const cut = (under, over, crossings) =>
  crossings.reduce((rest, b) => rest.subtract(over.intersect(b)), under);

const STROKE = 1.2;
const front = cut(letter(STROKE), moved(letter(STROKE + 0.6)), [box(2.4, 10.2, 4.8, 3.6)]);
const back = cut(moved(letter(STROKE)), letter(STROKE + 0.6), [
  box(2.4, 4.2, 4.8, 3.6),
  box(6.6, 0.6, 5.4, 4.8),
  box(7.2, 6.6, 5.4, 4.8),
]);

// 16px version: same idea, wider gaps and only the crossing that matters at that size.
const GAP_SMALL = 1.05;
const smallFront = letter(STROKE);
const smallBack = moved(shape(outer(STROKE)))
  .subtract(moved(shape(counters(STROKE)[1])))
  .subtract(shape(outer(STROKE + GAP_SMALL)));

for (const item of [front, back, smallFront, smallBack]) item.translate(new paper.Point(1.2, 1.2));

const data = (item) =>
  item.pathData.replace(/-?\d*\.?\d+(?:e-?\d+)?/g, (n) => String(round(Number(n))));
const MARK = { front: data(front), back: data(back) };
const SMALL = { front: data(smallFront), back: data(smallBack) };
const SIZE = 17.4;

const fontFile = await readFile(
  "node_modules/@fontsource/albert-sans/files/albert-sans-latin-700-normal.woff",
);
const font = opentype.parse(
  fontFile.buffer.slice(fontFile.byteOffset, fontFile.byteOffset + fontFile.byteLength),
);
/** One line of text as a path, tightened like the site's wordmark, left edge flush at x. */
function text(line, x, baseline, size) {
  const options = { letterSpacing: -0.025 };
  const flush = x - font.getPath(line, 0, 0, size, options).getBoundingBox().x1;
  const path = font.getPath(line, flush, baseline, size, options);
  return { d: path.toPathData(3), box: path.getBoundingBox() };
}

function horizontal() {
  const size = 8.4;
  const x = SIZE + 4.6;
  const a = text("Build", x, 7.7, size);
  const b = text("Benefits", x, 15.9, size);
  return { width: round(Math.max(a.box.x2, b.box.x2)), height: SIZE, name: a.d + b.d, dx: 0 };
}
function stacked() {
  const line = text("Build Benefits", 0, SIZE + 9.2, 6.6);
  const width = round(line.box.x2);
  return { width, height: round(line.box.y2), name: line.d, dx: round((width - SIZE) / 2) };
}
const LAYOUTS = {
  symbol: { width: SIZE, height: SIZE, name: "", dx: 0 },
  horizontal: horizontal(),
  stacked: stacked(),
};
const VERSIONS = {
  color: [INK, AQUA, INK],
  reversed: [WHITE, AQUA, WHITE],
  ink: [INK, INK, INK],
  white: [WHITE, WHITE, WHITE],
};

function svg({ width, height, name, dx }, [a, b, c], { pad = 0, bg = "", mark = MARK } = {}) {
  const [w, h] = [round(width + pad * 2), round(height + pad * 2)];
  const move = dx ? ` transform="translate(${dx})"` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${w} ${h}">` +
    `<title>Build Benefits</title>` +
    (bg ? `<path fill="${bg}" d="M${-pad} ${-pad}h${w}v${h}h${-w}z"/>` : "") +
    `<path fill="${a}"${move} d="${mark.front}"/><path fill="${b}"${move} d="${mark.back}"/>` +
    (name ? `<path fill="${c}" d="${name}"/>` : "") +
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
for (const [layout, geometry] of Object.entries(LAYOUTS)) {
  for (const [color, fills] of Object.entries(VERSIONS)) {
    const source = svg(geometry, fills);
    await writeFile(`public/logo/${layout}-${color}.svg`, source);
    await writeFile(
      `public/logo/${layout}-${color}.png`,
      await png(source, layout === "symbol" ? 2048 : 3000),
    );
  }
}

const symbol = svg(LAYOUTS.symbol, VERSIONS.color);
const small = svg(LAYOUTS.symbol, VERSIONS.color, { mark: SMALL });
await writeFile("src/app/icon.png", await png(symbol, 512));
await writeFile(
  "src/app/favicon.ico",
  ico([
    { size: 16, file: await png(small, 16) },
    { size: 32, file: await png(symbol, 32) },
    { size: 48, file: await png(symbol, 48) },
  ]),
);
// iPhones paint transparency black, so this one sits on white.
await writeFile(
  "src/app/apple-icon.png",
  await png(svg(LAYOUTS.symbol, VERSIONS.color, { pad: 3.4, bg: WHITE }), 180),
);
await writeFile(
  "src/app/opengraph-image.png",
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: PALE } })
    .composite([{ input: await png(svg(LAYOUTS.horizontal, VERSIONS.color), 760) }])
    .png()
    .toBuffer(),
);
await writeFile("src/app/opengraph-image.alt.txt", "Build Benefits");

await writeFile(
  "src/components/logo-paths.ts",
  `// Generated by scripts/build-logo.mjs. Do not edit by hand.\n` +
    `export const MARK_VIEWBOX = "0 0 ${SIZE} ${SIZE}";\n` +
    `export const MARK = ${JSON.stringify(MARK, null, 2)} as const;\n` +
    `export const LOCKUP = ${JSON.stringify(LAYOUTS.horizontal, null, 2)} as const;\n`,
);
console.log("Logo files written to public/logo and src/app");
