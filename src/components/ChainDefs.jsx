/**
 * Shared SVG paint for the gold chain and the charms, mounted once in App.
 * Colours come from the theme tokens (--gold-*), so light and dark repaint by themselves.
 * Kept in the render tree (0x0, not display:none) because some browsers drop gradients
 * defined inside a display:none SVG.
 */
const stop = (offset, color, opacity) => (
  <stop key={`${offset}-${color}`} offset={offset} style={{ stopColor: `var(${color})`, stopOpacity: opacity ?? 1 }} />
);

// One cable-chain link facing us (an oval ring) and one seen edge-on (a bar), both centred on 0,0
const FACE = "M0 -10.2a6.6 10.2 0 1 1 0 20.4a6.6 10.2 0 1 1 0-20.4ZM0 -6.7a3.2 6.7 0 1 0 0 13.4a3.2 6.7 0 1 0 0-13.4Z";
const faceAt = (y) => `M12 ${y - 10.2}a6.6 10.2 0 1 1 0 20.4a6.6 10.2 0 1 1 0-20.4ZM12 ${y - 6.7}a3.2 6.7 0 1 0 0 13.4a3.2 6.7 0 1 0 0-13.4Z`;

export default function ChainDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <defs>
        {/* round wire: dark core, bright crest, dark edge */}
        <radialGradient id="mj-tube" cx="0.5" cy="0.5" r="0.5">
          {stop(0.5, "--gold-4")}
          {stop(0.6, "--gold-3")}
          {stop(0.7, "--gold-1")}
          {stop(0.76, "--gold-hi")}
          {stop(0.84, "--gold-2")}
          {stop(0.94, "--gold-3")}
          {stop(1, "--gold-4")}
        </radialGradient>
        {/* light from the top left */}
        <linearGradient id="mj-light" x1="0" y1="0" x2="1" y2="1">
          {stop(0, "--gold-hi", 0.55)}
          {stop(0.45, "--gold-hi", 0)}
          {stop(0.6, "--gold-4", 0)}
          {stop(1, "--gold-4", 0.65)}
        </linearGradient>
        <linearGradient id="mj-bar" x1="0" y1="0" x2="1" y2="0">
          {stop(0, "--gold-4")}
          {stop(0.28, "--gold-2")}
          {stop(0.48, "--gold-hi")}
          {stop(0.66, "--gold-2")}
          {stop(1, "--gold-4")}
        </linearGradient>
        <linearGradient id="mj-barshade" x1="0" y1="0" x2="0" y2="1">
          {stop(0, "--gold-4", 0.7)}
          {stop(0.18, "--gold-4", 0)}
          {stop(0.82, "--gold-4", 0)}
          {stop(1, "--gold-4", 0.7)}
        </linearGradient>
        {/* polished face of a charm, and its bevel (the same light seen from the other side) */}
        <linearGradient id="mj-metal" x1="0.15" y1="0" x2="0.85" y2="1">
          {stop(0, "--gold-hi")}
          {stop(0.22, "--gold-1")}
          {stop(0.55, "--gold-2")}
          {stop(0.82, "--gold-3")}
          {stop(1, "--gold-4")}
        </linearGradient>
        <linearGradient id="mj-metal-rev" x1="0.85" y1="1" x2="0.15" y2="0">
          {stop(0, "--gold-1")}
          {stop(0.3, "--gold-2")}
          {stop(0.7, "--gold-3")}
          {stop(1, "--gold-4")}
        </linearGradient>
        {/* polished onyx */}
        <radialGradient id="mj-onyx" cx="0.36" cy="0.3" r="0.8">
          {stop(0, "--onyx-1")}
          {stop(0.55, "--onyx-2")}
          {stop(1, "--onyx-2")}
        </radialGradient>
        {/* the light that runs over a charm when the chain reaches it */}
        <linearGradient id="mj-glint" x1="0" y1="0" x2="1" y2="0">
          {stop(0, "--gold-hi", 0)}
          {stop(0.5, "--gold-hi", 0.85)}
          {stop(1, "--gold-hi", 0)}
        </linearGradient>

        <g id="mj-face">
          <path fillRule="evenodd" d={FACE} fill="url(#mj-tube)" />
          <path fillRule="evenodd" d={FACE} fill="url(#mj-light)" />
        </g>
        <g id="mj-edge">
          <rect x="-2.35" y="-10.7" width="4.7" height="21.4" rx="2.35" fill="url(#mj-bar)" />
          <rect x="-2.35" y="-10.7" width="4.7" height="21.4" rx="2.35" fill="url(#mj-barshade)" />
        </g>

        {/* One 24 x 30 tile of cable chain: face link, edge link, face link, with its own shadow */}
        <g id="mj-tile">
          <g transform="translate(1 1.6)" style={{ fill: "var(--chain-shadow)" }}>
            <path fillRule="evenodd" d={faceAt(0)} />
            <path fillRule="evenodd" d={faceAt(30)} />
            <rect x="9.65" y="4.3" width="4.7" height="21.4" rx="2.35" />
          </g>
          <use href="#mj-face" x="12" y="0" />
          <use href="#mj-face" x="12" y="30" />
          <use href="#mj-edge" x="12" y="15" />
        </g>
        <pattern id="mj-chain" width="24" height="30" patternUnits="userSpaceOnUse">
          <use href="#mj-tile" />
        </pattern>
        {/* phones: 80% scale, kept centred in the same 24px column */}
        <pattern id="mj-chain-sm" width="24" height="30" patternUnits="userSpaceOnUse" patternTransform="translate(2.4 0) scale(0.8)">
          <use href="#mj-tile" />
        </pattern>
        {/* inner pages: a fine 12px chain */}
        <pattern id="mj-chain-xs" width="24" height="30" patternUnits="userSpaceOnUse" patternTransform="scale(0.5)">
          <use href="#mj-tile" />
        </pattern>
      </defs>
    </svg>
  );
}
