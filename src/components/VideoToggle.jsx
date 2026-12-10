import { useTranslation } from "react-i18next";
import { Pause, Play } from "@phosphor-icons/react";
import { toggleBackdrop, useBackdrop, useBackdropRefused } from "../utils/Backdrop.js";

/**
 * Pauses the background video. A loop that runs beside the content needs a way to stop it
 * (WCAG 2.2.2); the choice is remembered. Hidden when there is nothing moving to stop.
 * While the phone refuses to start the video on its own, it is a play button that starts it.
 */
export default function VideoToggle({ className = "", row = false }) {
  const { t } = useTranslation();
  const mode = useBackdrop();
  const refused = useBackdropRefused();
  if (mode !== "playing" && mode !== "paused") return null;
  const playing = mode === "playing" && !refused;
  const label = playing ? t("video.pause") : t("video.play");
  const Icon = playing ? Pause : Play;
  // in the phone menu: a labelled row, for screens too narrow to fit it in the bar
  if (row) {
    return (
      <button type="button" className={`flex min-h-12 w-full items-center gap-3 py-3 text-start text-text ${className}`} onClick={toggleBackdrop}>
        <Icon size={22} weight="light" className="text-accent" aria-hidden="true" />
        {label}
      </button>
    );
  }
  return (
    <button type="button" className={`icon-btn ${className}`} aria-label={label} title={label} onClick={toggleBackdrop}>
      <Icon size={22} weight="light" aria-hidden="true" />
    </button>
  );
}
