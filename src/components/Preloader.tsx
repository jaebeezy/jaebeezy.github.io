import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";

/** Counts 000 → 999 (a nod to the old "+999" mark), then wipes up off the screen. */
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
        duration: 1.8,
        ease: "power3.inOut",
        onUpdate: () => {
          count.textContent = String(Math.round(counter.v)).padStart(3, "0");
        },
      })
        .to(".preloader__bar span", { scaleX: 1, duration: 1.8, ease: "power3.inOut" }, 0)
        // Hold here until web fonts have loaded.
        .call(() => {
          if (!fontsReady) tl.pause();
        })
        .call(onDone)
        .to(".preloader__inner", { yPercent: -40, opacity: 0, duration: 0.8, ease: "power3.in" })
        .to(root.current, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" }, "-=0.4")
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
        <span className="mono">jae young — portfolio</span>
        <span className="preloader__count">000</span>
        <div className="preloader__bar">
          <span />
        </div>
      </div>
    </div>
  );
}
