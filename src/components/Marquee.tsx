import { useRef } from "react";
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from "../lib/gsap";
import { marqueeWords } from "../data";

/** An endless ticker whose speed and direction follow your scroll velocity. */
export function Marquee() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // The track holds two identical halves, so moving -50% loops seamlessly.
        const loop = gsap.to(".marquee__track", { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
        // Start deep into the repeats so reversing (negative timeScale) never hits time 0.
        loop.totalTime(loop.duration() * 1000);

        const speed = { value: 1 };
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const boost = Math.min(Math.abs(self.getVelocity()) / 250, 8);
            const dir = self.direction;
            gsap.fromTo(
              speed,
              { value: dir * (1 + boost) },
              {
                value: dir,
                duration: 1.2,
                ease: "power3.out",
                overwrite: true,
                onUpdate: () => {
                  loop.timeScale(speed.value);
                },
              },
            );
          },
        });
      });
    },
    { scope: root },
  );

  const half = (
    <div className="marquee__half">
      {marqueeWords.map((word) => (
        <span key={word} className="marquee__item">
          {word}
          <span className="marquee__star">✺</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="marquee" ref={root} aria-label={marqueeWords.join(", ")}>
      <div className="marquee__track" aria-hidden="true">
        {half}
        {half}
      </div>
    </div>
  );
}
