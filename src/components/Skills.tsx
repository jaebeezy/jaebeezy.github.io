import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { panels } from "../data";

const pad = (n: number) => String(n).padStart(2, "0");

const DESKTOP = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const MOBILE = "(max-width: 767px) and (prefers-reduced-motion: no-preference)";

/**
 * Desktop: the section pins and the panels slide sideways as you scroll down.
 * Mobile: panels stack and reveal one by one.
 */
export function Skills() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(DESKTOP, () => {
        const track = root.current!.querySelector<HTMLElement>(".skills__track")!;
        const count = root.current!.querySelector<HTMLElement>(".skills__count")!;
        const panelEls = gsap.utils.toArray<HTMLElement>(".panel");
        const distance = () => track.scrollWidth - window.innerWidth;

        const horizontal = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            scrub: 1,
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const i = Math.round(self.progress * (panelEls.length - 1));
              count.textContent = `${pad(i + 1)} / ${pad(panelEls.length)}`;
            },
          },
        });

        gsap.to(".skills__progress span", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });

        panelEls.forEach((panel, i) => {
          // containerAnimation lets triggers fire based on horizontal position inside the pinned track.
          const trigger =
            i === 0
              ? { trigger: root.current, start: "top 60%" }
              : { trigger: panel, containerAnimation: horizontal, start: "left 65%" };

          gsap
            .timeline({ scrollTrigger: { ...trigger, toggleActions: "play none none reverse" } })
            .from(panel.querySelector(".panel__title"), { yPercent: 60, opacity: 0, duration: 1, ease: "expo.out" })
            .from(panel.querySelector(".panel__bar span"), { scaleX: 0, duration: 1.2, ease: "expo.inOut" }, "<")
            .from(
              panel.querySelectorAll("li, .panel__note"),
              { y: 30, opacity: 0, stagger: 0.06, duration: 0.9, ease: "expo.out" },
              "<0.2",
            );

          // The giant number drifts against the scroll direction for depth.
          gsap.fromTo(
            panel.querySelector(".panel__num"),
            { xPercent: 30 },
            {
              xPercent: -30,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: horizontal,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });
      });

      mm.add(MOBILE, () => {
        gsap.utils.toArray<HTMLElement>(".panel").forEach((panel) => {
          gsap
            .timeline({ scrollTrigger: { trigger: panel, start: "top 75%" } })
            .from(panel.querySelector(".panel__bar span"), { scaleX: 0, duration: 1.2, ease: "expo.inOut" })
            .from(panel.querySelectorAll("li, .panel__note"), { y: 20, opacity: 0, stagger: 0.05, duration: 0.8 }, "<0.2");
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="skills" ref={root}>
      <div className="skills__head mono">
        <span>(02) — toolkit</span>
        <span className="skills__count">
          01 / {pad(panels.length)}
        </span>
      </div>

      <div className="skills__track">
        {panels.map((panel, i) => (
          <article className="panel" key={panel.title}>
            <span className="panel__num" aria-hidden="true">
              {pad(i + 1)}
            </span>
            <div className="panel__body">
              <h2 className="panel__title">{panel.title}</h2>
              <div className="panel__bar">
                <span style={{ width: `${panel.level * 100}%` }} />
              </div>
              <ul>
                {panel.items.map((item, j) => (
                  <li key={item}>
                    <span>{item}</span>
                    <span className="mono">{pad(j + 1)}</span>
                  </li>
                ))}
              </ul>
              {panel.note && <p className="panel__note">{panel.note}</p>}
            </div>
          </article>
        ))}
      </div>

      <div className="skills__progress">
        <span />
      </div>
    </section>
  );
}
