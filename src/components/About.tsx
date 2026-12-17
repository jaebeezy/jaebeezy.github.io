import { useRef } from "react";
import { MOTION_OK, SplitText, gsap, useGSAP } from "../lib/gsap";
import { facts } from "../data";

export function About({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(".about__text", { type: "words" });
        // Words "ink in" one after another, like reading along.
        gsap
          .timeline()
          .from(split.words, { opacity: 0.1, y: 12, duration: 0.8, stagger: 0.022, ease: "power2.out" })
          .from(".facts > div", { y: 20, opacity: 0, duration: 0.9, stagger: 0.08, ease: "expo.out" }, 0.35);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="view about" ref={root}>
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
        passion for <em>design philosophy</em>, and my interest in <em>technology</em>.
      </p>
      <dl className="facts mono">
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
