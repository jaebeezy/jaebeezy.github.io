import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "../lib/gsap";
import { setCursorLabel } from "../lib/cursor";
import { canvasEvents } from "../lib/canvasEvents";

const PAPER = "#f3efe6";
const INK = "#141311";

/** Seconds with no new pets before the orb tucks itself away. */
const HIDE_AFTER = 4;
/** One full 360° turn takes this many seconds. */
const TURN_SECONDS = 3.2;
/** How long the old number takes to roll out and the new one to roll in. */
const ROLL_SECONDS = 0.38;

/** Shared between the DOM side (which knows when a pet happens) and the orb (which draws it). */
interface Tally {
  from: number;
  to: number;
  /** 0 → 1 while rolling from `from` to `to`. */
  roll: number;
}

// The count sits on a small black enamel plate on each side of the orb's upper half, clear
// of the straps. The plate is a patch of sphere, so its texture is drawn on its own canvas.
const PLATE_W = 256;
const PLATE_H = 280;

function drawPlate(ctx: CanvasRenderingContext2D, tally: Tally) {
  ctx.clearRect(0, 0, PLATE_W, PLATE_H);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(4, 4, PLATE_W - 8, PLATE_H - 8, 28);
  ctx.fill();
  ctx.strokeStyle = "#cfd3d8";
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = PAPER;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = '500 24px "Roboto Mono", ui-monospace, monospace';
  ctx.fillText("NANA PETS", PLATE_W / 2, 62);

  // The old count slides up and out while the new one slides in from below.
  const e = 1 - Math.pow(1 - tally.roll, 3); // ease-out
  const top = 76;
  const bottom = PLATE_H - 22;
  const mid = (top + bottom) / 2;
  const travel = bottom - top;
  ctx.save();
  ctx.beginPath();
  ctx.rect(10, top, PLATE_W - 20, bottom - top);
  ctx.clip();
  ctx.font = '800 130px "Nanum Myeongjo", serif';
  ctx.textBaseline = "middle";
  if (tally.roll < 1) {
    ctx.globalAlpha = 1 - e;
    ctx.fillText(String(tally.from), PLATE_W / 2, mid + 8 - e * travel);
  }
  ctx.globalAlpha = tally.roll < 1 ? e : 1;
  ctx.fillText(String(tally.to), PLATE_W / 2, mid + 8 + (1 - e) * travel);
  ctx.restore();
}

/** Mirror-polished chrome. It only looks like chrome because of the reflections (see Reflections). */
const chrome = <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.06} />;
const GEMS = { green: "#18a83a", clear: "#ffffff", red: "#d4161c" };

/** Gives the scene something to reflect: a soft studio "room", so chrome reads as chrome. */
function Reflections() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/** Looks down at the orb a little, so the flat ring reads as an ellipse instead of a line. */
function LookAtOrb() {
  const camera = useThree((s) => s.camera);
  useEffect(() => camera.lookAt(0, 0.45, 0), [camera]);
  return null;
}

/** A faceted stone in a chrome bezel. Its front (+z) faces out from the orb. */
function Jewel({ color, size = 1 }: { color: string; size?: number }) {
  return (
    <group scale={size * 1.3}>
      <mesh>
        <torusGeometry args={[0.085, 0.022, 12, 32]} />
        {chrome}
      </mesh>
      <mesh position={[0, 0, 0.012]} scale={[1, 1, 0.5]}>
        <icosahedronGeometry args={[0.08, 0]} />
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.02} flatShading />
      </mesh>
    </group>
  );
}

/** A small round stud. */
function Stud() {
  return (
    <mesh scale={[1, 1, 0.6]}>
      <sphereGeometry args={[0.04, 16, 12]} />
      {chrome}
    </mesh>
  );
}

/** The flared cross on top: each arm widens to a flat end with a notch in it. */
function useCrossGeometry() {
  return useMemo(() => {
    const c = 0.045; // inner corner
    const L = 0.25; // arm length
    const w = 0.13; // half the width at the end
    const notch = 0.035;
    const rot = (x: number, y: number, k: number) => {
      const a = (k * Math.PI) / 2;
      return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)] as const;
    };
    const shape = new THREE.Shape();
    for (let k = 0; k < 4; k++) {
      const p = (x: number, y: number) => rot(x, y, k);
      const [sx, sy] = p(c, c);
      if (k === 0) shape.moveTo(sx, sy);
      else shape.lineTo(sx, sy);
      const [c1x, c1y] = p(c, L * 0.62);
      const [e1x, e1y] = p(w, L);
      shape.quadraticCurveTo(c1x, c1y, e1x, e1y);
      const [nx, ny] = p(0, L - notch);
      shape.lineTo(nx, ny);
      const [e2x, e2y] = p(-w, L);
      shape.lineTo(e2x, e2y);
      const [c2x, c2y] = p(-c, L * 0.62);
      const [ix, iy] = p(-c, c);
      shape.quadraticCurveTo(c2x, c2y, ix, iy);
    }
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.014,
      bevelSegments: 3,
      curveSegments: 16,
    });
    geo.center();
    return geo;
  }, []);
}

/** The flat ring: a thick washer, lying level. */
function useRingGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape().absarc(0, 0, 1.78, 0, Math.PI * 2, false);
    shape.holes.push(new THREE.Path().absarc(0, 0, 1.3, 0, Math.PI * 2, true));
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 96,
    });
    geo.center();
    return geo;
  }, []);
}

interface OrbProps {
  tally: RefObject<Tally>;
  pop: RefObject<THREE.Group | null>;
  animate: boolean;
  onHover: (over: boolean) => void;
  onPop: () => void;
}

/**
 * A chrome Vivienne Westwood style orb: a polished globe with a jewelled strap round its middle
 * and another over the top, a flared cross with a red stone, a foot, and a flat ring round it.
 * It turns all the way round.
 */
function Orb({ tally, pop, animate, onHover, onPop }: OrbProps) {
  const turn = useRef<THREE.Group>(null);
  const drawn = useRef("");
  const cross = useCrossGeometry();
  const ring = useRingGeometry();
  const { ctx, texture } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = PLATE_W;
    canvas.height = PLATE_H;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return { ctx: canvas.getContext("2d")!, texture };
  }, []);

  useEffect(() => {
    // Redraw once the fonts are in, in case the first frame used a fallback.
    document.fonts.ready.then(() => (drawn.current = ""));
    return () => {
      texture.dispose();
      cross.dispose();
      ring.dispose();
    };
  }, [texture, cross, ring]);

  // Just mounted at a new spot: spring in. (Done here, not in PetCounter, because the
  // 3D scene mounts a beat after the DOM, so this is the first moment the group exists.)
  useEffect(() => {
    const g = pop.current;
    if (!g) return;
    if (!animate) {
      g.scale.setScalar(1);
      return;
    }
    gsap.fromTo(g.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, duration: 1, ease: "elastic.out(1, 0.5)" });
  }, [pop, animate]);

  useFrame((state, delta) => {
    const t = tally.current;
    const key = `${t.from}>${t.to}@${t.roll.toFixed(3)}`;
    if (key !== drawn.current) {
      drawn.current = key;
      drawPlate(ctx, t);
      texture.needsUpdate = true;
    }
    const g = turn.current;
    if (!g || !animate) return;
    // Turns round its upright axis only, so the ring stays level. The angle only ever
    // grows, so a new pet never restarts the spin.
    g.rotation.y += (delta * Math.PI * 2) / TURN_SECONDS;
    g.position.y = Math.sin(state.clock.elapsedTime * 1.8) * 0.06; // a gentle bob
  });

  const R = 1.035; // where the straps sit, just proud of the globe
  const STRAP = 0.2; // strap width
  // Round the middle: stones with studs between them. Angle 0 faces you.
  const middle = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);
  const stoneColor = (i: number) => [GEMS.green, GEMS.clear, GEMS.clear, GEMS.clear][(i / 2) % 4];
  // Over the top, front to back: (elevation from the front, stone or stud).
  const over: [number, "stone" | "stud"][] = [
    [0.55, "stone"],
    [1.05, "stud"],
    [Math.PI - 1.05, "stud"],
    [Math.PI - 0.55, "stone"],
  ];

  return (
    <group ref={pop} scale={0}>
      <group
        ref={turn}
        // Raycast hits, so only the orb itself (not the empty canvas round it) reacts.
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(true);
        }}
        onPointerOut={() => onHover(false)}
        onClick={(e) => {
          e.stopPropagation();
          onPop();
        }}
      >
        {/* the globe */}
        <mesh>
          <sphereGeometry args={[1, 96, 64]} />
          {chrome}
        </mesh>

        {/* the count, on enamel plates on the two sides of the upper half (between the straps,
            above the ring, so the ring never hides them) */}
        {[0, Math.PI].map((facing) => (
          <mesh key={facing}>
            <sphereGeometry args={[1.004, 32, 24, facing - 0.42, 0.84, Math.PI * 0.17, Math.PI * 0.26]} />
            <meshStandardMaterial map={texture} transparent metalness={0} roughness={0.25} />
          </mesh>
        ))}

        {/* strap round the middle, with a lip along each edge */}
        <mesh>
          <cylinderGeometry args={[R, R, STRAP, 128, 1, true]} />
          {chrome}
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, (s * STRAP) / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[R, 0.018, 10, 128]} />
            {chrome}
          </mesh>
        ))}
        {middle.map((a, i) => (
          <group key={i} position={[Math.sin(a) * R, 0, Math.cos(a) * R]} rotation={[0, a, 0]}>
            {i % 2 === 0 ? <Jewel color={stoneColor(i)} size={i === 0 ? 1.25 : 0.9} /> : <Stud />}
          </group>
        ))}

        {/* strap over the top, front to back, with lips */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[R + 0.004, R + 0.004, STRAP, 96, 1, true, 0, Math.PI]} />
          {chrome}
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[(s * STRAP) / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[R + 0.004, 0.018, 10, 96, Math.PI]} />
            {chrome}
          </mesh>
        ))}
        {over.map(([e, kind]) => (
          <group key={e} position={[0, Math.sin(e) * (R + 0.006), Math.cos(e) * (R + 0.006)]} rotation={[-e, 0, 0]}>
            {kind === "stone" ? <Jewel color={GEMS.clear} size={0.95} /> : <Stud />}
          </group>
        ))}

        {/* collar and stem up to the cross */}
        <mesh position={[0, 1.04, 0]}>
          <cylinderGeometry args={[0.2, 0.24, 0.12, 48]} />
          {chrome}
        </mesh>
        <mesh position={[0, 1.18, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.22, 24]} />
          {chrome}
        </mesh>

        {/* the cross, with a red stone on each face */}
        <group position={[0, 1.64, 0]} scale={1.5}>
          <mesh geometry={cross}>{chrome}</mesh>
          {[1, -1].map((f) => (
            <group key={f} position={[0, 0, f * 0.055]} rotation={[0, f === 1 ? 0 : Math.PI, 0]}>
              <Jewel color={GEMS.red} size={0.6} />
            </group>
          ))}
        </group>

        {/* the foot */}
        <mesh position={[0, -1.02, 0]}>
          <cylinderGeometry args={[0.2, 0.17, 0.1, 48]} />
          {chrome}
        </mesh>

        {/* the ring: dead level */}
        <mesh geometry={ring} rotation={[-Math.PI / 2, 0, 0]}>
          {chrome}
        </mesh>
      </group>
    </group>
  );
}

/**
 * Size of the orb's square canvas, in px: a share of the window's width, so the orb itself
 * comes out about as big as Nana. The canvas is roomier than the orb (see FOOTPRINT), so the
 * springy entrance and the pop's swell never get cut off at its edges.
 */
const SIZE = () => Math.round(Math.min(820, Math.max(240, window.innerWidth * 0.37)));

/** Where the orb actually is inside its canvas, as fractions of the canvas size. */
const FOOTPRINT = { left: 0.15, right: 0.15, top: 0.17, bottom: 0.19 };

/** Anything a visitor can click, and Nana herself, which the orb must never cover. */
const KEEP_CLEAR = 'a[href], button, input, select, textarea, [role="button"], [data-cursor], nav, .shell__clock';

function keepClearRects(): DOMRect[] {
  const rects: DOMRect[] = [];
  for (const el of document.querySelectorAll<HTMLElement>(KEEP_CLEAR)) {
    if (el.closest(".pet-counter")) continue;
    const style = getComputedStyle(el);
    // Skip things that are there but not clickable (e.g. "jae young" hidden on home).
    if (style.pointerEvents === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width && r.height) rects.push(r);
  }
  // The cat's canvas is far bigger than the cat; the cat fills roughly its middle 60%.
  const cat = document.querySelector(".shell__cat")?.getBoundingClientRect();
  if (cat) rects.push(new DOMRect(cat.x + cat.width * 0.2, cat.y + cat.height * 0.15, cat.width * 0.6, cat.height * 0.65));
  return rects;
}

/** How many px² of the orb (not its whole canvas) at (x, y) lands on things to keep clear. */
function overlap(x: number, y: number, size: number, rects: DOMRect[]) {
  const pad = 12;
  const left = x + size * FOOTPRINT.left;
  const right = x + size * (1 - FOOTPRINT.right);
  const top = y + size * FOOTPRINT.top;
  const bottom = y + size * (1 - FOOTPRINT.bottom);
  let total = 0;
  for (const r of rects) {
    const w = Math.min(right, r.right + pad) - Math.max(left, r.left - pad);
    const h = Math.min(bottom, r.bottom + pad) - Math.max(top, r.top - pad);
    if (w > 0 && h > 0) total += w * h;
  }
  return total;
}

/**
 * A random spot where the orb sits fully inside the window and covers nothing clickable (its
 * canvas's empty margin may hang off the edge). Tries random spots first; if the page is too
 * crowded, tries smaller sizes, and as a last resort takes the spot that covers the least.
 */
function findSpot() {
  const rects = keepClearRects();
  const margin = 16;
  const full = SIZE();
  let best = { x: margin, y: margin, size: full, cover: Infinity };
  for (const size of [full, Math.round(full * 0.75), Math.round(full * 0.55)]) {
    const minX = margin - size * FOOTPRINT.left;
    const maxX = window.innerWidth - margin - size * (1 - FOOTPRINT.right);
    const minY = margin - size * FOOTPRINT.top;
    const maxY = window.innerHeight - margin - size * (1 - FOOTPRINT.bottom);
    if (maxX < minX || maxY < minY) continue;
    for (let i = 0; i < 80; i++) {
      const x = minX + Math.random() * (maxX - minX);
      const y = minY + Math.random() * (maxY - minY);
      const cover = overlap(x, y, size, rects);
      if (cover === 0) return { x, y, size };
      if (cover < best.cover) best = { x, y, size, cover };
    }
  }
  return best;
}

/**
 * Pops up somewhere random (and out of the way) the first time Nana is pet, then counts each
 * pet in place: the number rolls over while the orb keeps turning. After a few quiet seconds
 * it shrinks away, and the next pet brings it back somewhere new. Clicking it pops it and
 * resets the count to zero.
 */
interface PetCounterProps {
  count: number;
  animate: boolean;
  /** Called when the orb is clicked away: the count goes back to zero. */
  onReset: () => void;
}

export function PetCounter({ count, animate, onReset }: PetCounterProps) {
  const [spot, setSpot] = useState<{ x: number; y: number; size: number } | null>(null);
  const tally = useRef<Tally>({ from: count, to: count, roll: 1 });
  const pop = useRef<THREE.Group>(null);
  const hideTimer = useRef<number>(0);
  const shownCount = useRef(count);
  const destroying = useRef(false);

  /** Shrink away after a few quiet seconds. */
  const scheduleHide = () => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      const g = pop.current;
      if (!g || !animate) return setSpot(null);
      gsap.killTweensOf(g.scale);
      gsap.to(g.scale, { x: 0, y: 0, z: 0, duration: 0.45, ease: "back.in(2)", onComplete: () => setSpot(null) });
    }, HIDE_AFTER * 1000);
  };

  /** Clicked: burst, leave the page, and start the count over. */
  const destroy = () => {
    if (destroying.current) return;
    destroying.current = true;
    window.clearTimeout(hideTimer.current);
    setCursorLabel(null);
    // Reset here first, so the count going to 0 isn't mistaken for a pet.
    shownCount.current = 0;
    tally.current = { from: 0, to: 0, roll: 1 };
    onReset();
    const g = pop.current;
    if (!g || !animate) return setSpot(null);
    gsap.killTweensOf(g.scale);
    gsap
      .timeline({ onComplete: () => setSpot(null) })
      .to(g.scale, { x: 1.35, y: 1.35, z: 1.35, duration: 0.12, ease: "power2.out" })
      .to(g.scale, { x: 0, y: 0, z: 0, duration: 0.2, ease: "power3.in" });
  };

  const hover = (over: boolean) => {
    if (destroying.current) return;
    setCursorLabel(over ? "pop" : null);
    // Don't vanish while someone is going for it.
    if (over) window.clearTimeout(hideTimer.current);
    else scheduleHide();
  };

  useEffect(() => {
    // Only an actual new pet counts (not the stored count on page load, and not React
    // re-running this effect in development).
    if (count === shownCount.current) return;
    shownCount.current = count;

    // Roll the number from whatever is showing to the new count.
    const t = tally.current;
    t.from = t.to;
    t.to = count;
    t.roll = animate ? 0 : 1;
    if (animate) gsap.to(t, { roll: 1, duration: ROLL_SECONDS, ease: "none", overwrite: true });

    if (spot) {
      // Pet mid-burst: call the burst off and keep the orb.
      destroying.current = false;
      // Already up: a little bump (scale only, so the spin carries on untouched).
      const g = pop.current;
      if (g) {
        gsap.killTweensOf(g.scale);
        gsap.fromTo(g.scale, { x: 1.12, y: 1.12, z: 1.12 }, { x: 1, y: 1, z: 1, duration: 0.5, ease: "back.out(3)" });
      }
    } else {
      destroying.current = false;
      const { x, y, size } = findSpot();
      setSpot({ x, y, size });
    }
    scheduleHide();
    // `spot` is read, not reacted to: only a new count should run this.
  }, [count]);

  useEffect(
    () => () => {
      window.clearTimeout(hideTimer.current);
      setCursorLabel(null);
    },
    [],
  );

  if (!spot) return null;

  return createPortal(
    <div
      className="pet-counter"
      aria-live="polite"
      style={{ left: spot.x, top: spot.y, width: spot.size, height: spot.size }}
    >
      <span className="visually-hidden">Nana has been pet {count} times</span>
      <Canvas
        flat
        dpr={window.matchMedia("(pointer: coarse)").matches ? [1, 1.5] : [1, 2]}
        // Pulled back so the orb fills only the middle of the canvas, leaving room to swell.
        camera={{ position: [0, 2.0, 7.8], fov: 37 }}
        gl={{ alpha: true, antialias: true }}
        // The canvas lets clicks through (its empty margin may sit over other things), so
        // pointer events are read from the page and raycast against the orb instead.
        eventSource={document.body}
        events={canvasEvents}
      >
        <Reflections />
        <LookAtOrb />
        <ambientLight intensity={0.3} />
        <directionalLight position={[-3, 5, 5]} intensity={1.2} />
        <Orb tally={tally} pop={pop} animate={animate} onHover={hover} onPop={destroy} />
      </Canvas>
    </div>,
    document.body,
  );
}
