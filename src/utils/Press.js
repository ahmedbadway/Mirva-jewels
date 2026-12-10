/*
 * Press glint: a soft gold light spreads from the exact point a finger or cursor presses
 * a button (the ripple idea from the Liquid Metal Button on 21st.dev, in gold and in plain CSS).
 * One delegated listener for the whole site. Keyboard presses never animate
 * (pointerdown does not fire for them), and reduced motion turns it off.
 */

const PRESSABLE = ".btn, .chip, .btn-add";

export function installPressGlint() {
  if (typeof document === "undefined" || typeof document.body.animate !== "function") return () => {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  const onDown = (e) => {
    if (reduce.matches || e.button !== 0) return;
    const el = e.target instanceof Element ? e.target.closest(PRESSABLE) : null;
    if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return;
    const r = el.getBoundingClientRect();
    const glint = document.createElement("span");
    glint.className = "press-glint";
    glint.setAttribute("aria-hidden", "true");
    // physical pointer coordinates inside the button
    glint.style.left = `${e.clientX - r.left}px`;
    glint.style.top = `${e.clientY - r.top}px`;
    el.appendChild(glint);
    const grow = Math.max(r.width, r.height) / 9;
    const a = glint.animate(
      [
        { scale: "0.3", opacity: 0.9 },
        { scale: String(grow), opacity: 0 },
      ],
      { duration: 560, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
    a.onfinish = () => glint.remove();
    a.oncancel = () => glint.remove();
  };

  document.addEventListener("pointerdown", onDown, { passive: true });
  return () => document.removeEventListener("pointerdown", onDown);
}
