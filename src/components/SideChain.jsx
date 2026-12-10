import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import RopeChain from "../utils/RopeChain.js";

/*
 * The living gold rope down the side of a page. Render it as the first child of a `.chain-scope`;
 * every `.station` inside that scope hangs on it. The motion, the light and the charms' lighting
 * live in utils/RopeChain.js: this component only mounts it and tells it when the layout changed.
 *
 * `watch` re-measures when the stations change (shop filter). A language switch moves the rail
 * to the other side, so it re-measures too.
 */
export default function SideChain({ watch }) {
  const ref = useRef(null);
  const rope = useRef(null);
  const { i18n } = useTranslation();

  useEffect(() => {
    const host = ref.current;
    const scope = host?.parentElement;
    if (!scope) return undefined;
    const chain = new RopeChain(host, scope);
    rope.current = chain;
    return () => {
      chain.destroy();
      rope.current = null;
    };
  }, []);

  useEffect(() => {
    rope.current?.track();
    rope.current?.measure();
  }, [watch, i18n.language]);

  return <div ref={ref} className="side-chain" aria-hidden="true" />;
}
