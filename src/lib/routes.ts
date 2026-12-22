/**
 * The site's pages. There's no router library: the page is one screen, and the URL
 * (jae-young.com/about, /work, /contact) just says which view is showing in it.
 */
export const ROUTES = ["about", "work", "contact"] as const;

/** Real pages that aren't in the nav: you have to find them (/nana opens on Nana's 7th pet). */
export const SECRET_ROUTES = ["nana"] as const;

export type Route = "home" | (typeof ROUTES)[number] | (typeof SECRET_ROUTES)[number];

/** "/about" → "about"; anything unknown (or "/") → "home". */
export function routeFromPath(path: string): Route {
  const name = path.replace(/^\/+|\/+$/g, "");
  const known: readonly string[] = [...ROUTES, ...SECRET_ROUTES];
  return known.includes(name) ? (name as Route) : "home";
}

export const pathFor = (route: Route) => (route === "home" ? "/" : `/${route}`);

/** What every view (home, about, …) is given. */
export interface ViewProps {
  /** True once the preloader is done and fonts are in: intros wait for it. */
  ready: boolean;
}
