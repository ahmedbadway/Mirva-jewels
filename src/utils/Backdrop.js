// The brand video behind every page (components/SiteBackdrop.jsx). One decision, shared by the
// backdrop, the hero (it shows the monogram when there is no video) and the pause button.
import { useSyncExternalStore } from "react";
import { media } from "../data/Catalog.js";
import { readStore, writeStore } from "./Storage.js";

const PAUSE_KEY = "mirva.video";
const REDUCE = "(prefers-reduced-motion: reduce)";
const listeners = new Set();

/**
 * "none"     no video file, or the visitor asked to save data: the plain onyx / pearl page
 * "still"    reduced motion: one frame that never moves (no pause button needed)
 * "paused"   stopped with the pause button, remembered across visits
 * "playing"  looping and muted
 */
function read() {
  if (!media.video) return "none";
  if (navigator.connection?.saveData) return "none";
  if (window.matchMedia(REDUCE).matches) return "still";
  return readStore(PAUSE_KEY) === "paused" ? "paused" : "playing";
}

let mode = read();

function set(next) {
  if (next === mode) return;
  mode = next;
  listeners.forEach((fn) => fn());
}

window.matchMedia(REDUCE).addEventListener("change", () => set(read()));

/** The pause button: playing <-> paused. */
export function toggleBackdrop() {
  if (mode !== "playing" && mode !== "paused") return;
  const next = mode === "playing" ? "paused" : "playing";
  writeStore(PAUSE_KEY, next);
  set(next);
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const useBackdrop = () => useSyncExternalStore(subscribe, () => mode);
