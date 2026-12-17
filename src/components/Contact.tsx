import { useRef } from "react";
import { MOTION_OK, gsap, useGSAP } from "../lib/gsap";
import { contactLinks } from "../data";

export function Contact({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(".contact__lede", { y: 20, opacity: 0, duration: 1 })
          .from(".rows li", { clipPath: "inset(0 0 100% 0)", y: 30, duration: 1.1, stagger: 0.08 }, 0.1)
          .from(".contact__sign", { opacity: 0, duration: 1 }, 0.6);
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
    <section className="view contact" ref={root}>
      <p className="contact__lede">feel free to reach out below — looking forward to it :)</p>

      <ul className="rows">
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
              <span className="rows__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>

      <p className="contact__sign mono">+999 재영 © {new Date().getFullYear()}</p>
    </section>
  );
}
