// What the visitor's device and settings allow, read from media queries.

/** Media query used with gsap.matchMedia(): animations only run when it matches. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** True unless the visitor has asked for reduced motion. */
export const motionOK = () => window.matchMedia(MOTION_OK).matches;

/** A mouse or trackpad: something that can hover precisely (so a custom cursor makes sense). */
export const hasFinePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Phones and tablets: a finger, weaker GPUs and high-density screens. */
export const isTouch = () => window.matchMedia("(pointer: coarse)").matches;

/**
 * Pixel ratio range for the WebGL canvases (the cat and the pet orb). Phones have 3x
 * screens; 1.5x looks the same at these sizes and is about half the pixels of 2x.
 */
export const canvasDpr = (): [number, number] => (isTouch() ? [1, 1.5] : [1, 2]);
