import { useRef } from "react";
import { MOTION_OK, SplitText, gsap, useGSAP } from "../lib/gsap";
import { contactLinks } from "../data";

export function Contact({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(".contact__title", { type: "lines,chars", mask: "lines" });
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 65%" } })
          .from(split.chars, { yPercent: 110, duration: 1.3, stagger: 0.04, ease: "expo.out" })
          .from(".contact__lede", { y: 20, opacity: 0, duration: 1, ease: "expo.out" }, 0.3)
          .from(".contact__links li", { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: "expo.out" }, 0.4);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  // Letters shuffle before settling, like a split-flap board.
  const scramble = contextSafe((el: HTMLElement, text: string) => {
    if (!window.matchMedia(MOTION_OK).matches) return;
    gsap.to(el, { duration: 0.7, scrambleText: { text, chars: "lowerCase", speed: 0.5 }, overwrite: true });
  });

  return (
    <section className="contact" ref={root}>
      <p className="section-label mono">(03) — contact</p>
      <h2 className="contact__title">
        let's
        <br />
        talk.
      </h2>
      <p className="contact__lede">feel free to reach out below — looking forward to it :)</p>

      <ul className="contact__links">
        {contactLinks.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              onPointerEnter={(e) =>
                scramble(e.currentTarget.querySelector<HTMLElement>(".contact__value")!, link.value)
              }
            >
              <span className="mono">{link.label}</span>
              <span className="contact__value">{link.value}</span>
              <span className="contact__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
