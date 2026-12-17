/**
 * The site's pages. There's no router library: the page is one screen, and the URL
 * (jae-young.com/about, /work, /contact) just says which view is showing in it.
 */
export const ROUTES = ["about", "work", "contact"] as const;

export type Route = "home" | (typeof ROUTES)[number];

/** "/about" → "about"; anything unknown (or "/") → "home". */
export function routeFromPath(path: string): Route {
  const name = path.replace(/^\/+|\/+$/g, "");
  return (ROUTES as readonly string[]).includes(name) ? (name as Route) : "home";
}

export const pathFor = (route: Route) => (route === "home" ? "/" : `${route}`);
