// Register every GSAP plugin once, in one place. Components import from here
// instead of "gsap" directly so registration is guaranteed before use.
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, ScrambleTextPlugin, useGSAP);

export { gsap, SplitText, useGSAP };

/** Words "ink in" one after another, like reading along (the intro text on /about and /work). */
export function inkIn(target: string) {
  const split = SplitText.create(target, { type: "words" });
  return gsap.from(split.words, { opacity: 0.1, y: 12, duration: 0.8, stagger: 0.022, ease: "power2.out" });
}
