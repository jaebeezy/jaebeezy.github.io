import { useRef } from "react";
import { MOTION_OK, SplitText, gsap, useGSAP } from "../lib/gsap";

export function About({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(".about__text", { type: "words" });
        // Words "ink in" one by one, tied to scroll position (scrub), like reading along.
        gsap.fromTo(
          split.words,
          { opacity: 0.12 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: ".about__text", start: "top 80%", end: "bottom 50%", scrub: true },
          },
        );
        gsap.from(".about .section-label", {
          y: 20,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 80%" },
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="about" ref={root}>
      <p className="section-label mono">(01) — about</p>
      <p className="about__text">
        i'm a software engineer based in new york city. previously i built things in iOS at{" "}
        <a
          href="https://apps.apple.com/us/app/fieldwire-construction-app/id780165517"
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="app ↗"
        >
          fieldwire
        </a>
        . i discovered my love for programming through my background in <em>applied mathematics</em>, my
        passion for <em>design philosophy</em>, and my interest in <em>technology</em>. these days i'm
        bringing the same eye for craft to the web.
      </p>
    </section>
  );
}
