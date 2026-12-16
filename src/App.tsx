import { useCallback, useEffect, useState } from "react";
import { ScrollSmoother, ScrollTrigger, prefersReducedMotion } from "./lib/gsap";
import { Preloader } from "./components/Preloader";
import { SmoothScroll } from "./components/SmoothScroll";
import { Cursor } from "./components/Cursor";
import { DotBackground } from "./components/DotBackground";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Marquee } from "./components/Marquee";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";

export default function App() {
  const [reduced] = useState(prefersReducedMotion);
  // "ready" flips once the preloader finishes and fonts are loaded; text-splitting
  // animations wait for it so they measure the final font, not the fallback.
  const [ready, setReady] = useState(reduced);
  const handleDone = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (!ready) return;
    ScrollSmoother.get()?.paused(false);
    ScrollTrigger.refresh();
  }, [ready]);

  return (
    <>
      {!reduced && <Preloader onDone={handleDone} />}
      <Cursor />
      <DotBackground src="/images/background.webp" />
      <div id="smooth-wrapper">
        {/* Rendered before the content so the smoother exists before any ScrollTrigger. */}
        <SmoothScroll />
        <div id="smooth-content">
          <main>
            <Hero ready={ready} />
            <About ready={ready} />
            <Marquee />
            <Contact ready={ready} />
          </main>
          <Footer />
        </div>
      </div>
    </>
  );
}
