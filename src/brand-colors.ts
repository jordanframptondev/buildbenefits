/**
 * The brand palette. The brand guide and the logo script read it from here.
 * The site's CSS uses the matching tokens in globals.css; a test keeps the two the same.
 */
export const COLORS = {
  ink: "#0E2342",
  aqua: "#6FBFCB",
  aquaLight: "#8CCDD6",
  aquaDeep: "#1C6F80",
  slate: "#52627A",
  pale: "#EEF4F7",
  white: "#FFFFFF",
};

/** WCAG contrast ratio between two hex colors. */
export function contrast(a: string, b: string) {
  const [light, dark] = [a, b].map(luminance).sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
