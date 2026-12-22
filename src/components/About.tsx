import { useRef } from "react";
import { MOTION_OK, SplitText, gsap, useGSAP } from "../lib/gsap";
import { aboutFooter } from "../data";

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
        Jae is originally born in Seoul, South Korea and is now based in New York City. 
        <br />
        <br />
        He discovered his love for programming through his background in applied mathematics, passion for design philosophy, and interest in technology. 
        <br />
        <br />
        He aims to bridge the gap between technology and creativity by developing applications that are both functional and beautiful.
      </p>
      <dl className="facts mono">
        {aboutFooter.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
