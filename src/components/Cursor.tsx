import { useRef } from "react";
import { gsap, hasFinePointer, useGSAP } from "../lib/gsap";

const INTERACTIVE = "a, button, [data-cursor]";

/**
 * A blend-mode cursor that trails the pointer and swells over links.
 * Elements can set data-cursor="label" to show a word inside it.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!hasFinePointer()) return;
    const el = root.current!;
    const label = el.querySelector<HTMLElement>(".cursor__label")!;
    document.documentElement.classList.add("has-cursor");

    gsap.set(el, { xPercent: -50, yPercent: -50 });
    // quickTo reuses one tween per axis: much cheaper than gsap.to on every mousemove.
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });

    let shown = false;
    const move = (e: PointerEvent) => {
      if (!shown) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        gsap.to(el, { opacity: 1, duration: 0.3 });
        shown = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);
    };

    let current: Element | null = null;
    const over = (e: PointerEvent) => {
      const target = (e.target as Element).closest(INTERACTIVE);
      if (target === current) return;
      current = target;
      const text = target?.getAttribute("data-cursor") ?? "";
      label.textContent = text;
      const size = target ? (text ? 88 : 52) : 14;
      gsap.to(el, { width: size, height: size, duration: 0.5, ease: "expo.out" });
      gsap.to(label, { opacity: text ? 1 : 0, duration: 0.2 });
    };

    const leaveWindow = () => {
      gsap.to(el, { opacity: 0, duration: 0.3 });
      shown = false;
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", leaveWindow);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leaveWindow);
      document.documentElement.classList.remove("has-cursor");
    };
  });

  return (
    <div className="cursor" ref={root} aria-hidden="true">
      <span className="cursor__label" />
    </div>
  );
}
