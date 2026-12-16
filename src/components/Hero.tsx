import { Suspense, lazy, useRef } from "react";
import { MOTION_OK, SplitText, gsap, useGSAP } from "../lib/gsap";
import { RESUME_URL } from "../data";
import { Magnetic } from "./Magnetic";

// three.js is heavy, so the cat loads in its own chunk after the page is up.
const Cat = lazy(() => import("./Cat"));

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Each line gets an overflow mask, so characters rise up from behind it.
        const split = SplitText.create(".hero__title", {
          type: "lines,chars",
          mask: "lines",
        });

        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(split.chars, { yPercent: 115, rotate: 6, duration: 1.5, stagger: 0.035 })
          .from(".hero__kr span", { yPercent: 100, opacity: 0, duration: 1.4, stagger: 0.12 }, 0.25)
          .from(".hero__reveal", { y: 24, opacity: 0, duration: 1.1, stagger: 0.07 }, 0.5);

        // Playful: each letter hops when the pointer brushes it.
        split.chars.forEach((char) =>
          char.addEventListener("pointerenter", () => {
            if (gsap.isTweening(char)) return;
            gsap.to(char, { yPercent: -14, duration: 0.22, yoyo: true, repeat: 1, ease: "power2.out" });
          }),
        );

        // As you scroll away, the name drifts up and fades out.
        gsap.to(".hero__title", {
          yPercent: -25,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="hero" ref={root}>
      <div className="hero__top mono">
        <span className="hero__reveal">software engineer</span>
        <span className="hero__reveal">new york city</span>
        <span className="hero__reveal">ios · design · web</span>
      </div>

      <span className="hero__kr" aria-hidden="true" data-speed="0.8">
        <span>재</span>
        <span>영</span>
      </span>

      <div className="hero__cat" data-speed="0.9">
        <Suspense fallback={null}>
          <Cat ready={ready} />
        </Suspense>
      </div>

      <h1 className="hero__title">
        hi, i'm
        <br />
        Jae Young
      </h1>

      <div className="hero__bottom">
        <p className="hero__reveal hero__sub">but you can just call me Jae ✌️</p>
        <div className="hero__reveal">
          <Magnetic>
            <a className="pill" href={RESUME_URL} target="_blank" rel="noopener noreferrer" data-cursor="cv">
              resume ↗
            </a>
          </Magnetic>
        </div>
        <span className="hero__reveal hero__scroll mono">
          scroll <i />
        </span>
      </div>
    </section>
  );
}
