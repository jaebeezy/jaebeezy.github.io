import { MOTION_OK, ScrollSmoother, gsap, useGSAP } from "../lib/gsap";

/**
 * Creates the ScrollSmoother instance. It renders nothing; it only has to mount
 * before the sections, because React runs effects of earlier siblings first.
 */
export function SmoothScroll() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const smoother = ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1.2,
        effects: true, // enables data-speed / data-lag parallax attributes
        // Phones scroll natively: smoothing touch scrolling fights the OS's own momentum
        // and costs a lot of main-thread work. data-speed parallax still works.
        smoothTouch: false,
      });
      smoother.paused(true); // stays locked until the preloader lifts
      return () => smoother.kill();
    });
  });
  return null;
}
