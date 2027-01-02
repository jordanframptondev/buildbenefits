/** Red says how far to pull the picture sideways, green up or down, and mid-tone leaves it alone. So only the edges bend. */
const map = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">
<defs>
<linearGradient id="x"><stop offset="0" stop-color="#f00"/><stop offset=".09" stop-color="#800000"/><stop offset=".91" stop-color="#800000"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="#0f0"/><stop offset=".12" stop-color="#008000"/><stop offset=".88" stop-color="#008000"/><stop offset="1" stop-color="#000"/></linearGradient>
</defs>
<rect width="100" height="100" fill="url(#x)"/>
<rect width="100" height="100" fill="url(#y)" style="mix-blend-mode:screen"/>
</svg>`;

/** The bend at the edge of thick glass, for `backdrop-filter: url(#lens)`. Only Chromium browsers draw it. */
export function Lens() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <filter id="lens" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
        <feImage href={`data:image/svg+xml,${encodeURIComponent(map)}`} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="0.16" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
