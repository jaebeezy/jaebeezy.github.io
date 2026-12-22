import { useRef, type HTMLAttributes, type ReactNode } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { hasFinePointer, motionOK } from "../lib/media";

interface Props extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  strength?: number;
}

/**
 * Wraps an element so it leans toward the pointer and springs back on leave.
 * Any other props (className, data-cursor, …) go on the wrapper itself.
 */
export function Magnetic({ children, strength = 0.4, className, ...rest }: Props) {
  const root = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    if (!hasFinePointer() || !motionOK()) return;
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
    <span className={className ? `magnetic ${className}` : "magnetic"} ref={root} {...rest}>
      {children}
    </span>
  );
}
