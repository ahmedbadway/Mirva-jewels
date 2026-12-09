import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/*
 * Tiny hash router: #/ , #/shop , #/product/3 , #/reviews , #/story , #/how-to-order , #/contact
 * Hash URLs work on GitHub Pages without 404 tricks, and shared links keep the site preview.
 */

// Home sections reachable as their own links: route -> element id of the charm section
export const HOME_SECTIONS = {
  "/": "top",
  "/story": "story",
  "/how-to-order": "how-to-order",
  "/reviews-preview": "reviews-preview",
  "/contact": "contact",
};

function parse(hash) {
  const raw = decodeURIComponent((hash || "").replace(/^#/, "")) || "/";
  const path = raw.startsWith("/") ? raw.replace(/\/+$/, "") || "/" : "/";
  if (HOME_SECTIONS[path]) return { name: "home", section: HOME_SECTIONS[path], path };
  if (path === "/shop") return { name: "shop", path };
  if (path === "/reviews") return { name: "reviews", path };
  const m = path.match(/^\/product\/([^/]+)$/);
  if (m) return { name: "product", code: m[1], path };
  return { name: "notFound", path };
}

const RouteContext = createContext({ route: parse(""), navigate: () => {} });

export function RouterProvider({ children }) {
  const [route, setRoute] = useState(() => ({ ...parse(window.location.hash), key: 0 }));

  useEffect(() => {
    const onChange = () => setRoute((r) => ({ ...parse(window.location.hash), key: r.key + 1 }));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  // Clicking a link to the page you are already on still scrolls to its section.
  const navigate = useCallback((path) => {
    if (window.location.hash === `#${path}` || (path === "/" && !window.location.hash)) {
      setRoute((r) => ({ ...r, key: r.key + 1 }));
    } else {
      window.location.hash = path;
    }
  }, []);

  const value = useMemo(() => ({ route, navigate }), [route, navigate]);
  return <RouteContext.Provider value={value}>{children}</RouteContext.Provider>;
}

export const useRoute = () => useContext(RouteContext).route;
export const useNavigate = () => useContext(RouteContext).navigate;

/** Internal link: real href for semantics, same-page clicks still trigger scrolling. */
export function Link({ to: path, onClick, children, ...rest }) {
  const navigate = useNavigate();
  return (
    <a
      href={`#${path}`}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(path);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
