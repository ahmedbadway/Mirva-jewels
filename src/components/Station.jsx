import { useId } from "react";
import { useTranslation } from "react-i18next";

/*
 * A charm hung on the side chain. Drawn in a 48 x 72 box; the ring at the top
 * (centre 24, 7.5) is where it hangs, and where it swings from (see utils/RopeChain.js).
 * Paint comes from ChainDefs (mj-metal, mj-tube, mj-onyx ...).
 */

// The ring every charm hangs from
const RING = "M24 1.2a4.6 6.3 0 1 1 0 12.6a4.6 6.3 0 1 1 0-12.6ZM24 3.6a2.1 3.9 0 1 0 0 7.8a2.1 3.9 0 1 0 0-7.8Z";
// A slanted band of light, parked to the left of every charm; it crosses once the charm lights up
const GLINT = "M-14 0L-3 0L-17 72L-28 72Z";

const sparkle = (x, y) => `M${x} ${y - 4.6}L${x + 1} ${y - 1}L${x + 4.6} ${y}L${x + 1} ${y + 1}L${x} ${y + 4.6}L${x - 1} ${y + 1}L${x - 4.6} ${y}L${x - 1} ${y - 1}Z`;

// Beads around a rim
function milgrain(cx, cy, r, count, size) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return <circle key={i} cx={(cx + Math.cos(a) * r).toFixed(2)} cy={(cy + Math.sin(a) * r).toFixed(2)} r={size} style={{ fill: "var(--gold-hi)" }} opacity="0.75" />;
  });
}

const BEZEL = "M24 22.5a18.5 18.5 0 1 1 0 37a18.5 18.5 0 1 1 0-37ZM24 27.5a13.5 13.5 0 1 0 0 27a13.5 13.5 0 1 0 0-27Z";

const Neck = ({ to }) => <rect x="21.6" y="11" width="4.8" height={to - 11} rx="2.4" fill="url(#mj-bar)" />;

const DROP_OUT = "M24 13C27.6 20 40 30.5 40 46.5C40 57.4 32.8 65.5 24 65.5C15.2 65.5 8 57.4 8 46.5C8 30.5 20.4 20 24 13Z";
const DROP_MID = "M24 18.6C26.9 24.4 36.3 33.2 36.3 46.5C36.3 55.2 30.8 61.8 24 61.8C17.2 61.8 11.7 55.2 11.7 46.5C11.7 33.2 21.1 24.4 24 18.6Z";
const DROP_IN = "M24 21.8C26.4 26.6 34 34.4 34 46.5C34 54 29.6 59.6 24 59.6C18.4 59.6 14 54 14 46.5C14 34.4 21.6 26.6 24 21.8Z";

// Lobster clasp: a claw that narrows to a tip, a small mouth near the top closed by the spring gate
const CLAW = "M24 14C31 14 36.5 21 37 31C37.6 43 33.5 56 26.5 63.5C25.2 64.9 22.8 64.9 21.5 63.5C14.5 56 10.4 43 11 31C11.5 21 17 14 24 14Z";
const CLAW_MOUTH = "M24.6 21a4.4 9.2 0 1 1 0 18.4a4.4 9.2 0 1 1 0-18.4Z";

function shapeFor(kind, numeral) {
  switch (kind) {
    // Hero: an onyx drop set in gold
    case "drop":
      return {
        clip: <path d={DROP_OUT} />,
        sx: 36.5,
        sy: 22,
        body: (
          <>
            <path d={DROP_OUT} fill="url(#mj-metal)" />
            <path d={DROP_MID} fill="url(#mj-metal-rev)" />
            <path d={DROP_IN} fill="url(#mj-onyx)" />
            <ellipse cx="19.4" cy="41" rx="2.2" ry="6.4" transform="rotate(18 19.4 41)" style={{ fill: "var(--gold-hi)" }} opacity="0.3" />
            <circle cx="28.6" cy="53" r="1.1" style={{ fill: "var(--gold-hi)" }} opacity="0.22" />
          </>
        ),
      };
    // Shop: a coin with an eight-point star
    case "coin":
      return {
        clip: <circle cx="24" cy="41" r="19.5" />,
        sx: 37.5,
        sy: 24,
        body: (
          <>
            <Neck to={23} />
            <circle cx="24" cy="41" r="19.5" fill="url(#mj-metal)" />
            <circle cx="24" cy="41" r="16.6" fill="url(#mj-metal-rev)" />
            <circle cx="24" cy="41" r="15" fill="url(#mj-metal)" />
            {milgrain(24, 41, 18.05, 28, 0.6)}
            <g transform="translate(24 41)">
              <rect x="-6.6" y="-6.6" width="13.2" height="13.2" fill="url(#mj-metal-rev)" style={{ stroke: "var(--gold-4)" }} strokeWidth="0.5" />
              <rect x="-6.6" y="-6.6" width="13.2" height="13.2" transform="rotate(45)" fill="url(#mj-metal-rev)" style={{ stroke: "var(--gold-4)" }} strokeWidth="0.5" />
              <circle r="2.5" fill="url(#mj-onyx)" />
            </g>
          </>
        ),
      };
    // Story: an oval locket
    case "locket":
      return {
        clip: <ellipse cx="24" cy="42" rx="15.5" ry="20" />,
        sx: 37,
        sy: 25,
        body: (
          <>
            <Neck to={24} />
            <ellipse cx="24" cy="42" rx="15.5" ry="20" fill="url(#mj-metal)" />
            <ellipse cx="24" cy="42" rx="12.8" ry="17.2" fill="url(#mj-metal-rev)" />
            <ellipse cx="24" cy="42" rx="11.6" ry="16" fill="url(#mj-metal)" />
            <ellipse cx="24" cy="42" rx="7.6" ry="11.4" fill="none" style={{ stroke: "var(--gold-4)" }} strokeWidth="0.7" opacity="0.8" />
            <ellipse cx="24" cy="42" rx="2.6" ry="3.6" fill="url(#mj-onyx)" />
            <rect x="20" y="20.2" width="8" height="3.4" rx="1.4" fill="url(#mj-bar)" />
          </>
        ),
      };
    // Reviews and shop categories: an onyx cabochon in a beaded bezel
    case "bezel":
      return {
        clip: <circle cx="24" cy="41" r="18.5" />,
        sx: 37.5,
        sy: 24.5,
        body: (
          <>
            <Neck to={23.5} />
            <path fillRule="evenodd" d={BEZEL} fill="url(#mj-tube)" />
            <path fillRule="evenodd" d={BEZEL} fill="url(#mj-light)" />
            {milgrain(24, 41, 15.9, 22, 0.75)}
            <circle cx="24" cy="41" r="13.5" fill="url(#mj-onyx)" />
            <ellipse cx="19.4" cy="35.6" rx="3.9" ry="2.1" transform="rotate(-32 19.4 35.6)" style={{ fill: "var(--gold-hi)" }} opacity="0.32" />
          </>
        ),
      };
    // How to order: a numbered medallion
    case "step":
      return {
        clip: <circle cx="24" cy="41" r="19.5" />,
        sx: 37.5,
        sy: 24,
        body: (
          <>
            <Neck to={22.5} />
            <circle cx="24" cy="41" r="19.5" fill="url(#mj-metal)" />
            <circle cx="24" cy="41" r="16.6" fill="url(#mj-metal-rev)" />
            <circle cx="24" cy="41" r="15" fill="url(#mj-metal)" />
            <text x="24" y="41.5" textAnchor="middle" dominantBaseline="central" className="font-display" style={{ fontSize: "18px", fill: "var(--on-gold)" }}>
              {numeral}
            </text>
          </>
        ),
      };
    // End of the chain: a lobster clasp
    case "clasp":
    default:
      return {
        clip: <path d={CLAW} />,
        sx: 38,
        sy: 19,
        body: (
          <>
            <Neck to={15} />
            {/* the thumb lever, ridged */}
            <rect x="34.2" y="27" width="6.4" height="11" rx="2.6" fill="url(#mj-metal)" />
            <path d="M36 30.2h4.2M36 32.5h4.4M36 34.8h4.2" fill="none" style={{ stroke: "var(--gold-4)" }} strokeWidth="0.6" opacity="0.8" />
            <path d={CLAW} fill="url(#mj-metal)" />
            <path d={CLAW} transform="matrix(0.86 0 0 0.88 3.36 4.8)" fill="url(#mj-metal-rev)" />
            <path d={CLAW} transform="matrix(0.8 0 0 0.83 4.8 6.8)" fill="url(#mj-metal)" />
            {/* the mouth shows what is behind it; the gate closes its left wall */}
            <path d={CLAW_MOUTH} style={{ fill: "var(--surface)" }} />
            <path d={CLAW_MOUTH} fill="none" stroke="url(#mj-metal-rev)" strokeWidth="1.1" />
            <path d="M19.2 22.4C17 27.4 16.9 33.6 19.1 38.6" fill="none" style={{ stroke: "var(--gold-4)" }} strokeWidth="0.9" opacity="0.9" />
          </>
        ),
      };
  }
}

/** kind: drop | coin | locket | bezel | step | clasp. `n` is the number on a step. */
export default function Station({ kind, n, size }) {
  const { i18n } = useTranslation();
  const clipId = `st-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const numeral = kind === "step" ? Number(n).toLocaleString(i18n.language === "ar" ? "ar-EG" : "en-US") : null;
  const shape = shapeFor(kind, numeral);

  return (
    <span className="station" data-size={size} aria-hidden="true">
      <svg className="station-art" viewBox="0 0 48 72" width="48" height="72" focusable="false">
        <defs>
          <clipPath id={clipId}>{shape.clip}</clipPath>
        </defs>
        <path fillRule="evenodd" d={RING} fill="url(#mj-tube)" />
        <path fillRule="evenodd" d={RING} fill="url(#mj-light)" />
        {shape.body}
        <g clipPath={`url(#${clipId})`}>
          <path className="glint" d={GLINT} fill="url(#mj-glint)" />
        </g>
        <path className="sparkle" d={sparkle(shape.sx, shape.sy)} style={{ fill: "var(--gold-hi)" }} />
      </svg>
    </span>
  );
}
