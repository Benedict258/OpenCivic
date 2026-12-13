import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";

/** Path-based routes: "/" is the landing page, "/app/..." is the app. The server answers every non-API path with
 * index.html, so a direct load or refresh of /app works. */
export type AppRoute = "ask" | "words" | "documents" | "privacy";

export const ROUTE_PATHS: Record<AppRoute, string> = { ask: "/app", words: "/app/words", documents: "/app/documents", privacy: "/app/privacy" };

export function currentPath(): string {
  return location.pathname.replace(/\/+$/, "") || "/";
}

export function appRoute(path: string): AppRoute | null {
  const hit = (Object.keys(ROUTE_PATHS) as AppRoute[]).find((r) => ROUTE_PATHS[r] === path);
  return hit ?? null;
}

/** Old hash links (#/glossary, #/sources, #/about) from the first version of the app. */
export function upgradeLegacyHash(): void {
  const legacy: Record<string, string> = { "#/glossary": ROUTE_PATHS.words, "#/sources": ROUTE_PATHS.documents, "#/about": ROUTE_PATHS.privacy };
  const to = legacy[location.hash];
  if (to) history.replaceState(null, "", to);
}

export function navigate(to: string, replace = false): void {
  if (to !== location.pathname + location.search) {
    if (replace) history.replaceState(null, "", to);
    else history.pushState(null, "", to);
  }
  dispatchEvent(new Event("oc:navigate"));
  scrollTo(0, 0);
}

export function usePath(): string {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    const on = () => setPath(currentPath());
    addEventListener("popstate", on);
    addEventListener("oc:navigate", on);
    return () => {
      removeEventListener("popstate", on);
      removeEventListener("oc:navigate", on);
    };
  }, []);
  return path;
}

interface LinkProps {
  href: string;
  class?: string;
  children: ComponentChildren;
  "aria-current"?: "page";
  lang?: string;
  onNavigate?: () => void;
}

/** An ordinary link that changes page without a reload (new-tab and modified clicks behave as usual). */
export function Link({ href, children, onNavigate, ...rest }: LinkProps) {
  return (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onNavigate?.();
        navigate(href);
      }}
    >
      {children}
    </a>
  );
}
