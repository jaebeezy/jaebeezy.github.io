import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";

/** Radius (px) of the ball the preloader shrinks into before it disappears. */
const BALL = 22;

export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const count = root.current!.querySelector<HTMLElement>(".preloader__count")!;
      const counter = { v: 0 };
      let fontsReady = false;

      const tl = gsap.timeline();
      tl.to(counter, {
        v: 999,
        duration: 1.5,
        ease: "power3.inOut",
        onUpdate: () => {
          count.textContent = String(Math.round(counter.v)).padStart(3, "0");
        },
      })
        .to(".preloader__bar span", { scaleX: 1, duration: 1.5, ease: "power3.inOut" }, 0)
        // Hold here until web fonts have loaded.
        .call(() => {
          if (!fontsReady) tl.pause();
        })
        .call(onDone)
        .to(".preloader__inner", { scale: 0.4, opacity: 0, duration: 0.6, ease: "power3.in" })
        .fromTo(
          root.current,
          // Start big enough to cover the corners of the screen, whatever its shape.
          { clipPath: () => `circle(${Math.hypot(innerWidth, innerHeight) / 2 + 2}px at 50% 50%)` },
          { clipPath: `circle(${BALL}px at 50% 50%)`, duration: 1, ease: "expo.inOut" },
          "-=0.3",
        )
        .to(root.current, { clipPath: "circle(0px at 50% 50%)", duration: 0.35, ease: "back.in(3)" }, "+=0.08")
        .set(root.current, { display: "none" });

      document.fonts.ready.then(() => {
        fontsReady = true;
        if (tl.paused()) tl.play();
      });
    },
    { scope: root },
  );

  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="preloader__inner">
        <span className="preloader__count">000</span>
        <div className="preloader__bar">
          <span />
        </div>
      </div>
    </div>
  );
}
