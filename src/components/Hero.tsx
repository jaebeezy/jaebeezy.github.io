import { useRef } from "react";
import { SplitText, gsap, useGSAP } from "../lib/gsap";
import { MOTION_OK } from "../lib/media";
import type { ViewProps } from "../lib/routes";

/** The home view: the name and 재영. (The cat lives in the shell, so it survives view switches.) */
export function Hero({ ready }: ViewProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // No line mask: letters float up out of nothing (fading and sharpening as they
        // rise) instead of sliding out from behind a hard edge.
        const split = SplitText.create(".hero__title", { type: "words,chars" });

        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(split.chars, {
            yPercent: 70,
            rotate: 6,
            opacity: 0,
            filter: "blur(10px)",
            duration: 1.5,
            stagger: 0.035,
            clearProps: "filter", // don't leave a no-op blur on the letters afterwards
          })
          .from(".hero__kr span", { clipPath: "inset(100% 0 0 0)", y: 30, duration: 1.4, stagger: 0.12 }, 0.25);

        // Playful: each letter hops when the pointer brushes it.
        split.chars.forEach((char) =>
          char.addEventListener("pointerenter", () => {
            if (gsap.isTweening(char)) return;
            gsap.to(char, { yPercent: -14, duration: 0.22, yoyo: true, repeat: 1, ease: "power2.out" });
          }),
        );
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="view hero" ref={root}>
      <span className="hero__kr" aria-hidden="true">
        <span>재</span>
        <span>영</span>
      </span>
      <h1 className="hero__title">Jae Young</h1>
    </section>
  );
}
