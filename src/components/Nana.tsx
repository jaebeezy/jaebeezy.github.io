import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { MOTION_OK, motionOK } from "../lib/media";
import type { ViewProps } from "../lib/routes";

const LEAD = "This is my cat Nana. If you keep petting her, she will ";
const BITE = "bite you.";
const FIRST = LEAD + BITE;
const SECOND = "Just kidding. She's a total sweetheart. 😸";
/** Everything that gets typed. The line break is typed too, so the cursor drops to a new line. */
const ALL = FIRST + "\n" + SECOND;

/** Typing rhythm, in ms: a beat per key, longer after commas and full stops. */
const KEY_MS = 42;
const pauseAfter = (ch: string) => (ch === "." ? 420 : ch === "," ? 220 : 0);
/** When typing starts: once the photos have mostly come in. */
const START_MS = 1100;
/** How long the cursor sits blinking after "bite you." before "Just kidding." */
const BEAT_MS = 2000;

/**
 * All her photos, tiled into one box left to right (see .nana__photos in styles.css).
 * Each column is either one tall photo or two stacked: `tall` marks the tall ones, and
 * the rest pair up in order.
 */
const PHOTOS = [
  { src: "/images/nana-3.jpg", alt: "Nana asleep, stretched out over the arm of a red couch" },
  { src: "/images/nana-8.jpg", alt: "Nana curled up in a ball on a grey corduroy cushion, paw over her face" },
  { src: "/images/nana-9.jpg", alt: "Nana sitting on a rug in front of a mustard knot cushion, looking up", tall: true },
  { src: "/images/nana-5.jpg", alt: "Nana asleep on a brown duvet, paws stretched out" },
  { src: "/images/nana-7.jpg", alt: "Nana lying upside down on a red armchair, looking up" },
  { src: "/images/nana-4.jpg", alt: "Nana asleep on her back on a rug, under a wooden table leg" },
  { src: "/images/nana-2.jpg", alt: "Nana loafing on an orange couch, looking at the camera" },
];

/**
 * /nana: the secret page Nana's 7th pet unlocks. Her photos come in, then the text types
 * out like a terminal: the warning, a snap on "bite you.", a beat, then the truth.
 */
export function Nana({ ready }: ViewProps) {
  const root = useRef<HTMLElement>(null);
  const [typed, setTyped] = useState(() => (motionOK() ? 0 : ALL.length));
  const bitten = typed >= FIRST.length;
  const done = typed >= ALL.length;
  // The cursor blinks whenever it's waiting (the beat after "bite you.", and at the end),
  // and stays solid while keys are going.
  const waiting = typed === FIRST.length || done;

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // The photos wipe up into view one after another, sharpening as they settle.
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(".nana__shot", { clipPath: "inset(100% 0 0 0)", y: 40, duration: 1.2, stagger: 0.07 })
          .from(".nana__shot img", { scale: 1.2, filter: "blur(8px)", duration: 1.6, stagger: 0.07 }, 0);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  // Type one character at a time.
  useEffect(() => {
    if (!ready || done) return;
    const prev = ALL[typed - 1] ?? "";
    const wait = typed === 0 ? START_MS : typed === FIRST.length ? BEAT_MS : KEY_MS + pauseAfter(prev);
    // An emoji is two code units: step over both at once so half of one never shows.
    const step = /[\uD800-\uDBFF]/.test(ALL[typed] ?? "") ? 2 : 1;
    const timer = setTimeout(() => setTyped((n) => n + step), wait);
    return () => clearTimeout(timer);
  }, [ready, typed, done]);

  // As soon as "bite you." is typed, it snaps, like a nip.
  useGSAP(
    () => {
      if (!bitten || done || !motionOK()) return;
      // It's inline (so the text wraps exactly as it will when done), and transforms don't
      // move inline text, so this nudges it with `left` instead.
      gsap.fromTo(
        ".nana__bite",
        { left: 0 },
        { keyframes: { left: [0, -6, 6, -4, 4, -2, 0] }, duration: 0.45, ease: "none", delay: 0.15 },
      );
    },
    { scope: root, dependencies: [bitten] },
  );

  const lead = ALL.slice(0, Math.min(typed, LEAD.length));
  const bite = typed > LEAD.length ? ALL.slice(LEAD.length, Math.min(typed, FIRST.length)) : "";
  const rest = typed > FIRST.length ? ALL.slice(FIRST.length, typed) : "";
  const untyped = ALL.slice(typed);

  return (
    <section className="view nana" ref={root}>
      <div className="nana__photos">
        {PHOTOS.map((photo) => (
          <figure className={`nana__shot${photo.tall ? " is-tall" : ""}`} key={photo.src}>
            <img src={photo.src} alt={photo.alt} width={675} height={900} />
          </figure>
        ))}
      </div>
      {/* Screen readers get the whole text at once, not each keystroke. */}
      <p className="nana__text mono" aria-label={`${FIRST} ${SECOND}`}>
        {/* The not-yet-typed text is already there, just invisible. So every line is laid
            out (and centred) where it'll end up, and typing only reveals characters: nothing
            re-centres or jumps, and the photos above don't move as lines appear. */}
        <span aria-hidden="true">
          {lead}
          {bite && <span className="nana__bite">{bite}</span>}
          {rest}
          <span className={`nana__cursor${waiting ? " is-blinking" : ""}`} />
          <span className="nana__untyped">{untyped}</span>
        </span>
      </p>
    </section>
  );
}
