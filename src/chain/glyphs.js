import glyphs from "./glyphs.json";

/** The word a heading spells, for screen readers and search engines. */
export const glyphText = (key) => glyphs[key].t;

/** A heading word as an SVG, drawn from the same outlines the chain weaves through. */
export function glyphSvg(key) {
  const { w, h, p } = glyphs[key];
  const d = p
    .flat()
    .map((ring) => {
      const points = [];
      for (let i = 0; i < ring.length; i += 2) points.push(`${ring[i]} ${ring[i + 1]}`);
      return `M${points.join("L")}Z`;
    })
    .join("");
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
}
