import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/*
 * Path router on the History API. Every page is a real URL that search engines index:
 *   /                 home      /#story  /#how-to-order  /#reviews-preview  /#contact  (its sections)
 *   /shop/            shop      /product/3/   one piece      /reviews/   reviews
 * The build writes an HTML file for each page (scripts/Prerender.mjs), so GitHub Pages answers
 * them with status 200 and their own title, description, link preview and structured data. Any
 * other path gets 404.html: this same app, showing its not-found page.
 * Links shared before (#/shop, #/product/3, #/story ...) still work: they are moved on load.
 */
const BASE = import.meta.env.BASE_URL; // "/" locally, "/Mirva-jewels/" on GitHub Pages

// Home sections reachable as their own links: link path -> element id of the charm section
const SECTIONS = {
  "/": "top",
  "/story": "story",
  "/how-to-order": "how-to-order",
  "/reviews-preview": "reviews-preview",
  "/contact": "contact",
};
const SECTION_IDS = new Set(Object.values(SECTIONS));

/** A broken escape in a typed or pasted link (%E0%A4) must not take the whole page down. */
function decode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/** Where a link path lives: "/shop" -> "/Mirva-jewels/shop/", "/story" -> "/Mirva-jewels/#story". */
export function hrefFor(to) {
  const section = SECTIONS[to];
  if (section) return section === "top" ? BASE : `${BASE}#${section}`;
  return `${BASE}${to.replace(/^\/+|\/+$/g, "")}/`;
}

function parse() {
  const { pathname, hash } = window.location;
  let path = pathname;
  if (`${pathname}/` === BASE) path = "/";
  else if (pathname.startsWith(BASE)) path = pathname.slice(BASE.length - 1);
  path = decode(path).replace(/\/index\.html$/, "/").replace(/\/+$/, "") || "/";
  if (path === "/") {
    const id = decode(hash.slice(1));
    // a fragment that is not a section (#main, from the skip link) leaves the scroll alone
    return { name: "home", path, section: !id ? "top" : SECTION_IDS.has(id) ? id : null };
  }
  if (path === "/shop") return { name: "shop", path };
  if (path === "/reviews") return { name: "reviews", path };
  const m = path.match(/^\/product\/([^/]+)$/);
  if (m) return { name: "product", code: m[1], path };
  return { name: "notFound", path };
}

/** Links from the hash era (#/shop, #/product/3, #/story): replace them with their real URL. */
function moveHashLink() {
  const { hash } = window.location;
  if (!hash.startsWith("#/")) return;
  const to = decode(hash.slice(1)).replace(/\/+$/, "") || "/";
  window.history.replaceState(null, "", hrefFor(to));
}

const RouteContext = createContext({ route: { name: "home", path: "/", section: "top", key: 0 }, navigate: () => {} });

export function RouterProvider({ children }) {
  const [route, setRoute] = useState(() => {
    moveHashLink();
    return { ...parse(), key: 0 };
  });

  // back and forward, and fragments the browser follows by itself
  useEffect(() => {
    const onPop = () => setRoute((r) => ({ ...parse(), key: r.key + 1 }));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // A link to the page you are already on still scrolls to its section.
  const navigate = useCallback((to) => {
    const url = hrefFor(to);
    if (url !== window.location.pathname + window.location.hash) window.history.pushState(null, "", url);
    setRoute((r) => ({ ...parse(), key: r.key + 1 }));
  }, []);

  const value = useMemo(() => ({ route, navigate }), [route, navigate]);
  return <RouteContext.Provider value={value}>{children}</RouteContext.Provider>;
}

export const useRoute = () => useContext(RouteContext).route;
export const useNavigate = () => useContext(RouteContext).navigate;

/** Internal link: a real URL (crawlable, opens in a new tab), plain clicks stay in the app. */
export function Link({ to, onClick, children, ...rest }) {
  const navigate = useNavigate();
  return (
    <a
      href={hrefFor(to)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
