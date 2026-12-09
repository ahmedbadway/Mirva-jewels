import { useId } from "react";

/*
 * A charm hanging on the gold chain. The chain passes through its bail (the ring
 * at the top); ChainSvg reads [data-charm] elements in DOM order and threads
 * the chain through each one. It lights up (.is-lit) when the chain reaches it.
 *
 * kinds: pendant (hero), stone (story / reviews), step (how-to-order, numbered), clasp (contact)
 */
export default function Charm({ kind = "stone", n, size = 56, className = "" }) {
  const id = useId().replace(/:/g, "");
  const gold = `g${id}`;
  const gem = `s${id}`;
  const glow = `w${id}`;

  return (
    <span data-charm className={`charm ${className}`} style={{ width: size, height: size * 1.4 }} aria-hidden="true">
      <svg viewBox="0 0 60 84" width={size} height={size * 1.4} overflow="visible">
        <defs>
          <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--chain-1)" />
            <stop offset="0.55" stopColor="var(--chain-2)" />
            <stop offset="1" stopColor="var(--chain-3)" />
          </linearGradient>
          <linearGradient id={gem} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="var(--chain-1)" />
            <stop offset="0.5" stopColor="var(--accent)" />
            <stop offset="1" stopColor="var(--accent-deep)" />
          </linearGradient>
          <radialGradient id={glow}>
            <stop offset="0" stopColor="var(--chain-1)" stopOpacity="0.45" />
            <stop offset="1" stopColor="var(--chain-1)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle className="charm-glint" cx="30" cy="50" r="34" fill={`url(#${glow})`} />

        {/* bail: the ring the chain runs through */}
        <ellipse cx="30" cy="8" rx="5.5" ry="6.5" fill="none" stroke={`url(#${gold})`} strokeWidth="2.6" />
        <path d="M30 14.5 V22" stroke={`url(#${gold})`} strokeWidth="2.4" />

        {kind === "pendant" && (
          <g>
            <path d="M30 22 L48 44 L30 78 L12 44 Z" fill="var(--surface-2)" stroke={`url(#${gold})`} strokeWidth="2.4" strokeLinejoin="round" />
            <path className="charm-stone" d="M30 27 L43 44 L30 70 L17 44 Z" fill={`url(#${gem})`} />
            <path d="M17 44 H43 M30 27 L24 44 L30 70 M30 27 L36 44 L30 70" stroke="var(--surface)" strokeOpacity="0.35" strokeWidth="1" fill="none" />
          </g>
        )}

        {kind === "stone" && (
          <g>
            <ellipse cx="30" cy="48" rx="19" ry="24" fill="var(--surface-2)" stroke={`url(#${gold})`} strokeWidth="2.4" />
            <ellipse className="charm-stone" cx="30" cy="48" rx="13.5" ry="18" fill={`url(#${gem})`} />
            <ellipse cx="25" cy="40" rx="4" ry="6" fill="var(--chain-1)" fillOpacity="0.45" />
          </g>
        )}

        {kind === "step" && (
          <g>
            <circle cx="30" cy="46" r="20" fill="var(--surface-2)" stroke={`url(#${gold})`} strokeWidth="2.4" />
            <circle className="charm-stone" cx="30" cy="46" r="15" fill={`url(#${gem})`} />
            <text x="30" y="52.5" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--on-accent)" style={{ fontFamily: "var(--font-display-en)" }}>
              {n}
            </text>
          </g>
        )}

        {kind === "clasp" && (
          <g>
            {/* lobster clasp */}
            <path
              d="M30 22 C44 22 48 36 48 50 C48 66 40 76 30 76 C20 76 12 66 12 50 C12 36 16 28 22 25"
              fill="var(--surface-2)"
              stroke={`url(#${gold})`}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path className="charm-stone" d="M30 30 C39 30 41 40 41 50 C41 61 36 68 30 68 C24 68 19 61 19 50 C19 42 21 35 25 32" fill="none" stroke={`url(#${gem})`} strokeWidth="5" strokeLinecap="round" />
            <path d="M22 25 L27 31" stroke={`url(#${gold})`} strokeWidth="3" strokeLinecap="round" />
            <rect x="44" y="44" width="8" height="12" rx="2" fill={`url(#${gold})`} />
          </g>
        )}

        {/* sparkle that appears when lit */}
        <path className="charm-sparkle" d="M50 24 L52 29 L57 31 L52 33 L50 38 L48 33 L43 31 L48 29 Z" fill="var(--chain-1)" />
      </svg>
    </span>
  );
}
