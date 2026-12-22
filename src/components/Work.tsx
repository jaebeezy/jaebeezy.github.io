import { useRef } from "react";
import { MOTION_OK, SplitText, gsap, useGSAP } from "../lib/gsap";
import { workSkills } from "../data";

export function Work({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(".about__text", { type: "words" });
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(split.words, { opacity: 0.1, y: 12, duration: 0.8, stagger: 0.022, ease: "power2.out" })
          .from(".tech__title, .tech__label", { y: 20, opacity: 0, duration: 1, stagger: 0.06 }, 0.35)
          .from(".tech__items li", { y: 16, opacity: 0, duration: 0.8, stagger: 0.03 }, 0.5);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="view work" ref={root}>
      <p className="about__text">
        I'm a Software Engineer based in NYC specializing in building products for mobile devices. 
        <br/>
        <br/>
        I also enjoy designing and building websites and learning about the newest tools. 
        <br/>
        <br/>
        Previously I built all things iOS at{" "}
        <a
          href="https://apps.apple.com/us/app/fieldwire-construction-app/id780165517"
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="app ↗"
        >
          Fieldwire
        </a>
        {" "}where I was able to ship key features that helped thousands of construction workers manage their workflows.
      </p>

      <div className="tech">
        <h2 className="tech__title">TECH</h2>
        <div className="tech__groups">
          {workSkills.map((group) => (
            <section key={group.label}>
              <h3 className="tech__label">{group.label}</h3>
              <ul className="tech__items">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
