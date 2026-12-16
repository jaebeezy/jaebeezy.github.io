import { useRef, type ReactNode } from "react";
import { MOTION_OK, gsap, hasFinePointer, useGSAP } from "../lib/gsap";

/** Wraps an element so it leans toward the pointer and springs back on leave. */
export function Magnetic({ children, strength = 0.4 }: { children: ReactNode; strength?: number }) {
  const root = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    if (!hasFinePointer() || !window.matchMedia(MOTION_OK).matches) return;
    const el = root.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, 0.35)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, 0.35)" });

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  });

  return (
    <span className="magnetic" ref={root}>
      {children}
    </span>
  );
}
