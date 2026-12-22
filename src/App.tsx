import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { MOTION_OK, gsap, prefersReducedMotion, useGSAP } from "./lib/gsap";
import { ROUTES, pathFor, routeFromPath, type Route } from "./lib/routes";
import { RESUME_URL } from "./data";
import { Preloader } from "./components/Preloader";
import { Cursor } from "./components/Cursor";
import { DotBackground } from "./components/DotBackground";
import { Magnetic } from "./components/Magnetic";
import { Clock } from "./components/Clock";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Work } from "./components/Work";
import { Contact } from "./components/Contact";
import { Nana } from "./components/Nana";
// import { Fun } from "./components/Fun";

// three.js is heavy, so the cat loads in its own chunk after the page is up.
const Cat = lazy(() => import("./components/Cat"));

const VIEWS = { home: Hero, about: About, work: Work, contact: Contact, nana: Nana };

export default function App() {
  const [reduced] = useState(prefersReducedMotion);
  // "ready" flips once the preloader finishes and fonts are loaded; text-splitting
  // animations wait for it so they measure the final font, not the fallback.
  const [ready, setReady] = useState(reduced);
  const handleDone = useCallback(() => setReady(true), []);

  // Two pieces of state, because switching takes a moment:
  // - route: where we're going. The nav, URL, cat and background react to it at once.
  // - view:  what's on screen. It changes only after the old view has animated out.
  const [route, setRoute] = useState<Route>(() => routeFromPath(location.pathname));
  const [view, setView] = useState(route);

  // Bumped on every switch, so a view always remounts and replays its intro.
  const [visit, setVisit] = useState(0);

  const viewRef = useRef<HTMLDivElement>(null);
  const target = useRef(route);
  const shown = useRef(route);
  const leaving = useRef(false);

  // Where the nav sits: above the name (home) or in the top bar (every other page).
  // It lags behind `route` so the nav can fade out in its old spot first.
  const [navHome, setNavHome] = useState(route === "home");
  const navHomeRef = useRef(navHome);
  const navFadeIn = useRef(false);
  // A nav move waiting for the view swap (see placeNav).
  const navWaiting = useRef<(() => void) | null>(null);

  /** Fade the nav out where it is, move it to where the current target wants it, fade it in. */
  const placeNav = useCallback(() => {
    const move = () => {
      const want = target.current === "home";
      // Coming home while the old page is still animating out: the stage is still as tall as
      // that page, so the nav would land above it and then drop once the name replaces it.
      // Wait for the swap and put the nav in place along with the name instead.
      if (want && leaving.current) {
        navWaiting.current = move;
        return;
      }
      if (want === navHomeRef.current) {
        // Changed our mind mid-fade (e.g. home → about → home): stay put, just come back.
        gsap.to(".nav", { autoAlpha: 1, duration: 0.25, ease: "power1.out", overwrite: true });
        return;
      }
      navHomeRef.current = want;
      navFadeIn.current = true;
      setNavHome(want);
    };
    if (!window.matchMedia(MOTION_OK).matches) return move();
    gsap.to(".nav", { autoAlpha: 0, duration: 0.18, ease: "power1.in", overwrite: true, onComplete: move });
  }, []);

  /** Animate the current view out, then put the latest requested one on screen. */
  const show = useCallback((next: Route) => {
    const movesNav = (next === "home") !== (target.current === "home");
    target.current = next;
    setRoute(next);
    // Leaving or returning to home moves the nav between its two spots.
    if (movesNav) placeNav();
    // Mid-exit already: when it finishes it shows whatever was asked for last.
    if (leaving.current || next === shown.current) return;

    const swap = () => {
      leaving.current = false;
      shown.current = target.current;
      setView(target.current);
      setVisit((v) => v + 1);
      window.scrollTo(0, 0);
      const pendingNav = navWaiting.current;
      navWaiting.current = null;
      pendingNav?.();
    };
    
    const parts = viewRef.current?.querySelectorAll(":scope > * > *");
    if (!parts?.length || !window.matchMedia(MOTION_OK).matches) return swap();

    leaving.current = true;
    gsap.to(parts, { y: -28, opacity: 0, duration: 0.35, stagger: 0.04, ease: "power2.in", onComplete: swap });
  }, [placeNav]);

  /** Go to a page from code (adds a history entry, so Back works). */
  const navigate = useCallback(
    (next: Route) => {
      if (next !== target.current) history.pushState(null, "", pathFor(next));
      show(next);
    },
    [show],
  );

  const go = (e: MouseEvent, next: Route) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(next);
  };

  const openSecret = useCallback(() => navigate("nana"), [navigate]);

  useEffect(() => {
    // Browser back/forward buttons.
    const onPop = () => show(routeFromPath(location.pathname));
    // Escape takes you home.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || target.current === "home") return;
      history.pushState(null, "", "/");
      show("home");
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
    };
  }, [show]);

  // The nav has just been rendered in its new spot: fade it in there (before paint, so it
  // never flashes at full strength first).
  useLayoutEffect(() => {
    if (!navFadeIn.current) return;
    navFadeIn.current = false;
    gsap.fromTo(".nav", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power1.out" });
  }, [navHome]);

  useEffect(() => {
    document.title = route === "home" ? "999" : `${route}`;
  }, [route]);

  useGSAP(
    () => {
      if (!ready || reduced) return;
      gsap.from([".shell__top", ".nav li", ".shell__aside"], {
        y: 24,
        opacity: 0,
        duration: 1.1,
        stagger: 0.07,
        delay: 0.5,
        ease: "expo.out",
      });
    },
    { dependencies: [ready] },
  );

  const View = VIEWS[view];

  // One nav, shown in one of two places: above the name on home, pinned to the top bar
  // (next to "jae young") everywhere else.
  const pageNav = (
    <nav aria-label="pages">
      <ul className="nav">
        {ROUTES.map((r) => (
          <li key={r}>
            <a
              href={pathFor(r)}
              className={r === route ? "is-active" : undefined}
              aria-current={r === route ? "page" : undefined}
              onClick={(e) => go(e, r)}
            >
              <span className="nav__slash">/</span>
              {r}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <>
      {!reduced && <Preloader onDone={handleDone} />}
      <Cursor />
      <DotBackground src="/images/background.webp" />

      <div className={`shell${route === "home" ? " is-home" : ""}`}>
        <header className="shell__top mono">
          <a className="shell__home" href="/" onClick={(e) => go(e, "home")} data-cursor="home">
            jae young
          </a>
          {!navHome && pageNav}
          {/* Magnetic wraps the whole tag (like the resume pill), so the paper tag moves with the text.
              An empty data-cursor makes the cursor bloom here with no label; data-cursor-size sets how big. */}
          <Magnetic className="shell__clock" data-cursor="" data-cursor-size="80">
            <span className="shell__where">
              📍 brooklyn, NYC <Clock />
            </span>
          </Magnetic>
        </header>

        {/* Nana is on every page but her own: /nana has her real photos instead. She leaves
            when that page swaps in (not on the click), so she fades out with the old page. */}
        {view !== "nana" && (
          <div className="shell__cat">
            <Suspense fallback={null}>
              <Cat ready={ready} onSecret={openSecret} />
            </Suspense>
          </div>
        )}

        {/* The page nav sits right above the content (on home: above the name). */}
        <div className="shell__stage">
          {navHome && pageNav}

          <main className="shell__view" ref={viewRef}>
            <View key={`${view}-${visit}`} ready={ready} />
          </main>
        </div>

        <footer className="shell__bottom">
          <div className="shell__aside">
            <span aria-hidden="true">✌️</span>
            <Magnetic>
              <a className="pill" href={RESUME_URL} target="_blank" rel="noopener noreferrer" data-cursor="cv">
                resumé ↗
              </a>
            </Magnetic>
          </div>
        </footer>
      </div>
    </>
  );
}
