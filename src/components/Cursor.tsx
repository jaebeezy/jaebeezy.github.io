import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { hasFinePointer } from "../lib/media";
import { CURSOR_LABEL_EVENT } from "../lib/cursor";

const INTERACTIVE = "a, button, [data-cursor]";

/** Seconds the cursor takes to catch up with the mouse. Lower = tighter, 0 = no trail. */
const FOLLOW = 0.12;

/**
 * A blend-mode cursor that trails the pointer and swells over links.
 * Elements can set data-cursor="label" to show a word inside it, or data-cursor=""
 * to make the cursor swell with no word (non-links only need this). data-cursor-size="80"
 * overrides how big it swells (px). Things that aren't DOM elements (like the 3D cat)
 * use setCursorLabel() from lib/cursor.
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
    const xTo = gsap.quickTo(el, "x", { duration: FOLLOW, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: FOLLOW, ease: "power3" });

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

    // What the cursor is over: a DOM element, or a label set from outside the DOM.
    let hovered: Element | null = null;
    let override: string | null = null;
    let last = "";

    const render = () => {
      const active = override !== null || hovered !== null;
      const text = override ?? hovered?.getAttribute("data-cursor") ?? "";
      const custom = override === null ? Number(hovered?.getAttribute("data-cursor-size")) : 0;
      const key = `${active}|${text}|${custom}`;
      if (key === last) return;
      last = key;
      label.textContent = text;
      const size = active ? custom || (text ? 88 : 52) : 14;
      gsap.to(el, { width: size, height: size, duration: 0.5, ease: "expo.out" });
      gsap.to(label, { opacity: text ? 1 : 0, duration: 0.2 });
    };

    const over = (e: PointerEvent) => {
      hovered = (e.target as Element).closest(INTERACTIVE);
      render();
    };
    const onLabel = (e: Event) => {
      override = (e as CustomEvent<string | null>).detail;
      render();
    };

    const leaveWindow = () => {
      gsap.to(el, { opacity: 0, duration: 0.3 });
      shown = false;
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    window.addEventListener(CURSOR_LABEL_EVENT, onLabel);
    document.documentElement.addEventListener("pointerleave", leaveWindow);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener(CURSOR_LABEL_EVENT, onLabel);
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
