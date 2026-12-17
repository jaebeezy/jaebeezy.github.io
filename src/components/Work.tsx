import { useRef } from "react";
import { MOTION_OK, gsap, useGSAP } from "../lib/gsap";
import { stack, work } from "../data";

export function Work({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          // Each row wipes in from its top border.
          .from(".rows li", { clipPath: "inset(0 0 100% 0)", y: 30, duration: 1.1, stagger: 0.09 })
          .from(".stack > div", { y: 20, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.4);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="view work" ref={root}>
      <ul className="rows">
        {work.map((item) => (
          <li key={item.name}>
            <a href={item.href} target="_blank" rel="noopener noreferrer">
              <span className="mono">{item.role}</span>
              <span>{item.name}</span>
              <span className="rows__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
      <dl className="stack facts mono">
        {stack.map((group) => (
          <div key={group.label}>
            <dt>{group.label}</dt>
            <dd>{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
