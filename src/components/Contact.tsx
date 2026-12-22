import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { MOTION_OK, motionOK } from "../lib/media";
import type { ViewProps } from "../lib/routes";
import { contactLinks } from "../data";

export function Contact({ ready }: ViewProps) {
  const root = useRef<HTMLElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(".contact__lede", { y: 20, opacity: 0, duration: 1 })
          .from(".links li", { y: 20, opacity: 0, duration: 1, stagger: 0.06 }, 0.1)
          .from(".contact__sign", { opacity: 0, duration: 1 }, 0.6);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  // Letters shuffle before settling, like a split-flap board.
  const scramble = contextSafe((el: HTMLElement, text: string) => {
    if (!motionOK()) return;
    gsap.to(el, { duration: 0.7, scrambleText: { text, chars: "lowerCase", speed: 0.5 }, overwrite: true });
  });

  return (
    <section className="view contact" ref={root}>
      <p className="contact__lede">
        Currently open for new opportunities.
        <br />
        <br />
        If you want to chat, you can find me below.
        <br />
        <br />
        Looking forward to hearing from you.
      </p>

      <ul className="links">
        {contactLinks.map((link) => (
          <li key={link.label}>
            <span className="mono">{link.label}</span>
            <a
              href={link.href}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              onPointerEnter={(e) => scramble(e.currentTarget, link.value)}
            >
              {link.value}
            </a>
          </li>
        ))}
      </ul>

      <p className="contact__sign mono">+999 재영 © {new Date().getFullYear()}</p>
    </section>
  );
}
