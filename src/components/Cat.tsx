import { useEffect, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MOTION_OK, gsap } from "../lib/gsap";
import { setCursorLabel } from "../lib/cursor";
import { canvasEvents } from "../lib/canvasEvents";
import { PetCounter } from "./PetCounter";

/** Where the pet count is kept between visits (per browser). */
const PETS_KEY = "nana-pets";
/** The pet that opens the secret /nana page. */
const SECRET_PET = 7;

/** Text shown in the custom cursor while hovering the cat. */
const HOVER_LABEL = "pet nana";

const FUR = "#ffb52e";
const PINK = "#f49ab0";
const INK = "#1d1b19";

/** How far away (in px) the cursor is treated as being; smaller = more dramatic turning. */
const LOOK_DEPTH = 3000;

type Pointer = { x: number; y: number } | null;

interface HeadProps {
  pointer: RefObject<Pointer>;
  spin: RefObject<THREE.Group | null>;
  ready: boolean;
  animate: boolean;
  /** False while another view is showing: the cat is hidden, so it ignores the pointer. */
  active: boolean;
  onPet: () => void;
}

/** The cat head, built from primitives so it can be lit, rotated and animated in real 3D. */
function CatHead({ pointer, spin, ready, animate, active, onPet }: HeadProps) {
  const look = useRef<THREE.Group>(null);
  const eyeL = useRef<THREE.Mesh>(null);
  const eyeR = useRef<THREE.Mesh>(null);
  const earL = useRef<THREE.Group>(null);
  const earR = useRef<THREE.Group>(null);
  const timers = useRef({ nextBlink: 2, blinkAt: -1, nextTwitch: 3.5, twitchAt: -1, twitchLeft: true });

  // Pop in with a springy scale once the preloader has lifted.
  useEffect(() => {
    const group = spin.current;
    if (!group || !ready) return;
    if (!animate) return;
    const tween = gsap.fromTo(
      group.scale,
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 1, z: 1, duration: 1.6, delay: 0.7, ease: "elastic.out(1, 0.45)" },
    );
    return () => {
      tween.kill();
    };
  }, [ready, animate, spin]);

  useFrame((state, delta) => {
    if (!animate || !look.current) return;
    const t = state.clock.elapsedTime;
    const damp = THREE.MathUtils.damp;

    // Turn toward the cursor: the angle from the canvas centre to the pointer.
    let yaw = Math.sin(t * 0.6) * 0.25; // idle sway when there's no pointer (e.g. touch)
    let pitch = 0;
    const p = pointer.current;
    if (p) {
      const rect = state.gl.domElement.getBoundingClientRect();
      yaw = Math.atan2(p.x - (rect.left + rect.width / 2), LOOK_DEPTH);
      pitch = Math.atan2(p.y - (rect.top + rect.height / 2), LOOK_DEPTH);
    }
    yaw = THREE.MathUtils.clamp(yaw, -0.75, 0.75);
    pitch = THREE.MathUtils.clamp(pitch, -0.5, 0.5);

    const head = look.current;
    head.rotation.y = damp(head.rotation.y, yaw, 7, delta);
    head.rotation.x = damp(head.rotation.x, pitch, 7, delta);
    head.rotation.z = damp(head.rotation.z, -yaw * 0.12, 5, delta); // curious head tilt
    head.position.y = Math.sin(t * 1.8) * 0.035; // breathing

    // Blink every few seconds.
    const tm = timers.current;
    if (t > tm.nextBlink) {
      tm.blinkAt = t;
      tm.nextBlink = t + 2.2 + Math.random() * 3.5;
    }
    const b = (t - tm.blinkAt) / 0.16;
    const lid = b >= 0 && b <= 1 ? 1 - Math.sin(b * Math.PI) * 0.92 : 1;
    eyeL.current!.scale.y = eyeR.current!.scale.y = 1.25 * lid;

    // Now and then, one ear flicks.
    if (t > tm.nextTwitch) {
      tm.twitchAt = t;
      tm.twitchLeft = Math.random() > 0.5;
      tm.nextTwitch = t + 3 + Math.random() * 4;
    }
    const e = t - tm.twitchAt;
    const flick = e >= 0 && e < 0.45 ? Math.sin(e * 38) * 0.18 * (1 - e / 0.45) : 0;
    earL.current!.rotation.z = 0.38 + (tm.twitchLeft ? flick : 0);
    earR.current!.rotation.z = -0.38 - (tm.twitchLeft ? 0 : flick);
  });

  const fur = <meshStandardMaterial color={FUR} roughness={0.5} />;
  const pink = <meshStandardMaterial color={PINK} roughness={0.55} />;
  const ink = <meshStandardMaterial color={INK} roughness={0.15} />;

  return (
    // These events come from raycasting the actual meshes, so they fire only
    // when the pointer is over the cat itself, not the empty canvas around it.
    <group
      ref={spin}
      scale={animate ? 0 : 1}
      onPointerOver={(e) => {
        if (!active) return;
        e.stopPropagation();
        setCursorLabel(HOVER_LABEL);
      }}
      onPointerOut={() => setCursorLabel(null)}
      onClick={(e) => {
        if (!active) return;
        e.stopPropagation();
        onPet();
      }}
    >
      <group ref={look}>
        {/* head */}
        <mesh scale={[1.1, 0.95, 0.95]}>
          <sphereGeometry args={[1, 64, 64]} />
          {fur}
        </mesh>

        {/* ears */}
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            ref={side === -1 ? earL : earR}
            position={[side * 0.6, 0.8, 0.12]}
            rotation={[0, 0, -side * 0.38]}
          >
            <mesh>
              <coneGeometry args={[0.4, 0.7, 48]} />
              {fur}
            </mesh>
            <mesh position={[0, -0.03, 0.23]} scale={[1, 1, 0.35]}>
              <coneGeometry args={[0.25, 0.48, 48]} />
              {pink}
            </mesh>
          </group>
        ))}

        {/* eyes, each with a glossy highlight */}
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * 0.34, 0.1, 0.84]}>
            <mesh ref={side === -1 ? eyeL : eyeR} scale={[1, 1.25, 0.6]}>
              <sphereGeometry args={[0.17, 32, 32]} />
              {ink}
            </mesh>
            <mesh position={[0.05, 0.09, 0.09]}>
              <sphereGeometry args={[0.055, 16, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}

        {/* nose */}
        <mesh position={[0, -0.11, 0.93]} scale={[1.3, 0.85, 0.7]}>
          <sphereGeometry args={[0.085, 24, 24]} />
          {pink}
        </mesh>

        {/* "ω" mouth: two half-torus arcs flipped into smiles */}
        {([-1, 1] as const).map((side) => (
          <mesh key={side} position={[side * 0.085, -0.2, 0.9]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.085, 0.018, 12, 32, Math.PI]} />
            {ink}
          </mesh>
        ))}

        {/* blush */}
        {([-1, 1] as const).map((side) => (
          <mesh key={side} position={[side * 0.6, -0.18, 0.72]} scale={[1, 0.6, 0.3]}>
            <sphereGeometry args={[0.16, 24, 24]} />
            <meshStandardMaterial color={PINK} transparent opacity={0.6} roughness={0.8} />
          </mesh>
        ))}

        {/* whiskers */}
        {([-1, 1] as const).flatMap((side) =>
          [-1, 0, 1].map((row) => (
            <mesh
              key={`${side}${row}`}
              position={[side * 0.88, -0.1 + row * 0.09, 0.66]}
              rotation={[0, side * 0.35, Math.PI / 2 + side * row * 0.14]}
            >
              <cylinderGeometry args={[0.01, 0.01, 0.55, 6]} />
              {ink}
            </mesh>
          )),
        )}
      </group>
    </group>
  );
}

/** A 3D cat that turns to face your cursor. Click it for a spin. */
interface CatProps {
  ready: boolean;
  active?: boolean;
  /** Called on the SECRET_PET-th pet. */
  onSecret?: () => void;
}

export default function Cat({ ready, active = true, onSecret }: CatProps) {
  const root = useRef<HTMLDivElement>(null);
  const pointer = useRef<Pointer>(null);
  const spin = useRef<THREE.Group>(null);
  // Read once: the app root always exists by the time this lazy chunk renders.
  const [eventRoot] = useState(() => document.getElementById("root")!);
  const [visible, setVisible] = useState(true);
  const [animate] = useState(() => window.matchMedia(MOTION_OK).matches);
  const [pets, setPets] = useState(() => Number(localStorage.getItem(PETS_KEY)) || 0);
  const lastPets = useRef(pets);

  // Reaching the secret pet by petting (not by loading the page with that count saved).
  useEffect(() => {
    const before = lastPets.current;
    lastPets.current = pets;
    if (pets === SECRET_PET && before === SECRET_PET - 1) onSecret?.();
  }, [pets, onSecret]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", move);

    // Stop rendering while the cat is scrolled out of view.
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(root.current!);
    return () => {
      window.removeEventListener("pointermove", move);
      io.disconnect();
      setCursorLabel(null);
    };
  }, []);

  // Clear the "pet" label if the cat hides while the pointer is on it.
  useEffect(() => {
    if (!active) setCursorLabel(null);
  }, [active]);

  const pet = () => {
    // Every click counts, even mid-twirl.
    setPets((n) => {
      const next = n + 1;
      try {
        localStorage.setItem(PETS_KEY, String(next));
      } catch {
        // Private mode etc.: still counts for this visit.
      }
      return next;
    });
    twirl();
  };

  const twirl = () => {
    const group = spin.current;
    if (!group || !animate || gsap.isTweening(group.rotation)) return;
    gsap
      .timeline()
      .to(group.rotation, { y: `+=${Math.PI * 2}`, duration: 1.1, ease: "back.inOut(1.6)" }, 0)
      .to(group.position, { y: 0.45, duration: 0.45, ease: "power2.out", yoyo: true, repeat: 1 }, 0.15);
  };

  return (
    <div className="cat" ref={root} aria-hidden="true">
      <Canvas
        // Phones have 3x screens; rendering WebGL at 1.5x looks the same at this size
        // and is about half the pixels of 2x.
        dpr={window.matchMedia("(pointer: coarse)").matches ? [1, 1.5] : [1, 2]}
        flat
        camera={{ position: [0, 0, 6.5], fov: 32 }}
        gl={{ alpha: true, antialias: true }}
        frameloop={animate && visible && active ? "always" : "demand"}
        // The canvas ignores the mouse (see .cat in styles.css) so it never blocks the
        // page under it; pointer events are read from the app root instead.
        eventSource={eventRoot}
        events={canvasEvents}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[-3, 4, 5]} intensity={1.9} />
        <directionalLight position={[3, 1, -4]} intensity={1.2} color="#ffe2b8" />
        <CatHead pointer={pointer} spin={spin} ready={ready} animate={animate} active={active} onPet={pet} />
      </Canvas>
      <span className="cat__shadow" />
      <PetCounter
        count={pets}
        animate={animate}
        onReset={() => {
          setPets(0);
          try {
            localStorage.setItem(PETS_KEY, "0");
          } catch {
            // Private mode etc.
          }
        }}
      />
    </div>
  );
}
