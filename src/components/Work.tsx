import { useRef } from "react";
import { MOTION_OK, gsap, useGSAP } from "../lib/gsap";
import { stack } from "../data";

export function Work({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          // Each group wipes in from its top border, then its items rise in one by one.
          .from(".stack__group", { clipPath: "inset(0 0 100% 0)", y: 30, duration: 1.1, stagger: 0.09 })
          .from(".stack__items li", { y: 16, opacity: 0, duration: 0.8, stagger: 0.03 }, 0.25);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  // Labels and items are shown exactly as written in data.ts (no forced upper/lower case).
  return (
    <section className="view work" ref={root}>
      {/* <dl className="stack">
        {stack.map((group) => (
          <div className="stack__group" key={group.label}>
            <dt className="stack__label">{group.label}</dt>
            <dd>
              <ul className="stack__items">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl> */}

      <p className="about__text">
        I'm a software engineer based in NYC. Previously I built things in iOS at{" "}
        <a
          href="https://apps.apple.com/us/app/fieldwire-construction-app/id780165517"
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="app ↗"
        >
          Fieldwire
        </a>

      </p>
    </section>
  );
}
