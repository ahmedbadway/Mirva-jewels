import { useEffect, useLayoutEffect, useRef } from "react";

/*
 * The gold chain down the side of a page. Render it as the first child of a `.chain-scope`;
 * every `.station` inside that scope hangs on it.
 *
 * - Length: from the top of the scope to the ring of the last station (the clasp).
 *   Measured on layout changes (ResizeObserver, font load), never on scroll.
 * - Growth: pure CSS (scroll-driven animation, see .chain-window in Index.css).
 * - Charms: light up when the chain tip (62% of the viewport) reaches them,
 *   through one IntersectionObserver; each swings once, the first time it lights.
 *
 * `watch` re-runs both effects when the stations change (shop filter).
 */

const RING_Y = 7.5 / 72; // ring centre inside a station, as a share of its height

function swing(station) {
  const art = station.querySelector(".station-art");
  if (!art || typeof art.animate !== "function") return;
  const d = document.documentElement.dir === "rtl" ? -1 : 1;
  const e = "cubic-bezier(0.37, 0, 0.63, 1)";
  art.animate(
    [
      { rotate: "0deg", easing: e },
      { rotate: `${9 * d}deg`, offset: 0.18, easing: e },
      { rotate: `${-6 * d}deg`, offset: 0.4, easing: e },
      { rotate: `${3.2 * d}deg`, offset: 0.6, easing: e },
      { rotate: `${-1.2 * d}deg`, offset: 0.8, easing: e },
      { rotate: "0deg" },
    ],
    { duration: 1700 },
  );
}

export default function SideChain({ watch }) {
  const ref = useRef(null);
  const svgRef = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const svg = svgRef.current;
    const scope = el?.parentElement;
    if (!scope || !svg) return undefined;
    const phone = window.matchMedia("(max-width: 639px)");

    const measure = () => {
      const stations = scope.querySelectorAll(".station");
      const last = stations[stations.length - 1];
      const top = scope.getBoundingClientRect().top;
      let h = scope.offsetHeight;
      if (last) {
        const r = last.getBoundingClientRect();
        h = r.top - top + r.height * RING_Y;
      }
      h = Math.max(1, Math.round(h));
      el.style.height = `${h}px`;
      // shift the pattern so a whole face link sits on the clasp ring, not a cut link
      const tile = phone.matches ? 24 : 30;
      const shift = h % tile;
      svg.setAttribute("viewBox", `0 ${-shift} 24 ${h}`);
      svg.querySelectorAll("rect").forEach((r) => {
        r.setAttribute("y", String(-shift));
        r.setAttribute("height", String(h + tile));
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(scope);
    scope.querySelectorAll("section, .chain-row").forEach((n) => ro.observe(n));
    phone.addEventListener("change", measure);
    let alive = true;
    document.fonts?.ready.then(() => alive && measure());
    return () => {
      alive = false;
      ro.disconnect();
      phone.removeEventListener("change", measure);
    };
  }, [watch]);

  useEffect(() => {
    const scope = ref.current?.parentElement;
    if (!scope) return undefined;
    const stations = [...scope.querySelectorAll(".station")];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      stations.forEach((s) => s.setAttribute("data-lit", ""));
      return undefined;
    }
    scope.setAttribute("data-chain-js", "");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const line = e.rootBounds ? e.rootBounds.bottom : window.innerHeight * 0.62;
          const lit = e.isIntersecting || e.boundingClientRect.top < line;
          const s = e.target;
          if (lit && !s.hasAttribute("data-lit")) {
            s.setAttribute("data-lit", "");
            if (!s.hasAttribute("data-swung")) {
              s.setAttribute("data-swung", "");
              swing(s);
            }
          } else if (!lit && s.hasAttribute("data-lit")) {
            s.removeAttribute("data-lit");
          }
        }
      },
      { rootMargin: "0px 0px -38% 0px" },
    );
    stations.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [watch]);

  return (
    <div ref={ref} className="side-chain" aria-hidden="true">
      <div className="chain-window">
        <svg ref={svgRef} className="chain-body" width="24" focusable="false">
          <rect className="chain-lg" x="0" width="24" fill="url(#mj-chain)" />
          <rect className="chain-sm" x="0" width="24" fill="url(#mj-chain-sm)" />
        </svg>
      </div>
    </div>
  );
}
