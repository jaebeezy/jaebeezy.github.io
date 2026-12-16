import { useEffect, useRef } from "react";
import { MOTION_OK } from "../lib/gsap";

interface Props {
  /** Image to render as dots. Any image works; dark areas become big dots. */
  src: string;
  /** Grid spacing in CSS px. Smaller = more detail, more work per frame. */
  cell?: number;
  /** Which part of the image stays in view when it's cropped to the screen (0–1). */
  focusX?: number;
  focusY?: number;
  /** Below this width, use finer dots (mobileCell) so detail holds up on small screens. */
  mobileBreakpoint?: number;
  /** Grid spacing on narrow screens. */
  mobileCell?: number;
  /**
   * How dots are shaded:
   * - "gray":  each dot takes the gray tone of its spot (ink → light gray). Readable, no color.
   * - "color": each dot takes the image's own color at its spot.
   * - "ink":   every dot is `color`; only dot size carries the picture.
   */
  tone?: "gray" | "color" | "ink";
  /** Dot color in "ink" mode. */
  color?: string;
}

/** Gray range for "gray" tone: darkest dots (0–255) and lightest dots. */
const GRAY_DARK = 22;
const GRAY_LIGHT = 200;

/** One color and the grid cells drawn in it, so each color needs only one fill per frame. */
interface ColorGroup {
  fill: string;
  cells: Uint32Array;
}

/** How far (px) around the cursor dots swell and part. */
const LENS = 170;

/**
 * Halftone dot art behind the whole site.
 *
 * 1. The image is drawn tiny onto a hidden canvas: one pixel per grid cell.
 * 2. Each pixel's darkness becomes that cell's dot size.
 * 3. Every frame the dots are redrawn with a slow wave running through them,
 *    and a "lens" around the cursor that makes nearby dots swell and part.
 */
export function DotBackground({
  src,
  cell = 9,
  focusX = 0.5,
  focusY = 0.38,
  color = "#141311",
  tone = "gray",
  mobileBreakpoint = 768,
  mobileCell = 5,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const animate = window.matchMedia(MOTION_OK).matches;

    let w = 0;
    let size = cell; // the grid spacing in use: changes between desktop and mobile
    let h = 0;
    let cols = 0;
    let rows = 0;
    let dark = new Float32Array(0);
    let groups: ColorGroup[] = [];
    let narrow = false;
    let raf = 0;
    let loaded = false;
    // Raw pointer, plus a smoothed copy so the lens glides instead of snapping.
    const pointer = { x: -1e4, y: -1e4, sx: -1e4, sy: -1e4 };

    const img = new Image();
    img.src = src;

    /** Re-sample the image into the dot grid (on load and on resize). */
    const sample = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      narrow = w < mobileBreakpoint;
      size = narrow ? mobileCell : cell;
      cols = Math.ceil(w / size);
      rows = Math.ceil(h / size);
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.imageSmoothingQuality = "high";
      // Paint white first, as a safety net: any area the image doesn't reach would
      // otherwise be transparent, which reads as black = full-size dots.
      o.fillStyle = "#fff";
      o.fillRect(0, 0, cols, rows);

      // "Cover": the smallest scale at which the image fills the whole screen with no
      // empty bands. It adapts to any screen shape: on a wide screen it matches the
      // width and crops top/bottom; on a tall phone it matches the height and crops the
      // sides. focusX/focusY choose which part survives the crop.
      const scale = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      o.drawImage(img, (cols - dw) * focusX, (rows - dh) * focusY, dw, dh);

      const px = o.getImageData(0, 0, cols, rows).data;
      const n = cols * rows;
      dark = new Float32Array(n);
      // Bucket similar shades together and average the real colors in each, so drawing
      // costs one fill per bucket instead of one per dot. Color mode uses 3 bits per
      // channel (≤512 buckets); gray mode uses 24 brightness levels.
      const buckets = new Map<number, { r: number; g: number; b: number; cells: number[] }>();
      for (let i = 0; i < n; i++) {
        const r = px[i * 4];
        const g = px[i * 4 + 1];
        const b = px[i * 4 + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        if (tone === "ink") {
          // Ink only: size carries everything, so stretch the contrast harder.
          const d = Math.min(1, Math.max(0, (1 - lum - 0.06) / 0.82));
          dark[i] = d ** 1.15;
        } else {
          // Every spot gets a dot; darker spots get bigger ones. Light areas stay as
          // small pale dots, so bright shapes (like white fur) still read as shapes.
          dark[i] = 0.35 + 0.65 * Math.min(1, Math.max(0, (1 - lum) / 0.85));
        }
        const key =
          tone === "color"
            ? ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5)
            : tone === "gray"
              ? Math.min(23, Math.floor(lum * 24))
              : 0;
        let bucket = buckets.get(key);
        if (!bucket) buckets.set(key, (bucket = { r: 0, g: 0, b: 0, cells: [] }));
        bucket.r += r;
        bucket.g += g;
        bucket.b += b;
        bucket.cells.push(i);
      }
      groups = [...buckets.values()].map((bk) => {
        const k = bk.cells.length;
        const r = bk.r / k;
        const g = bk.g / k;
        const b = bk.b / k;
        // Map brightness onto ink → light gray, so even the lightest dots stay visible on cream.
        const v = Math.round(GRAY_DARK + ((0.299 * r + 0.587 * g + 0.114 * b) / 255) * (GRAY_LIGHT - GRAY_DARK));
        return {
          fill:
            tone === "color"
              ? `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`
              : tone === "gray"
                ? `rgb(${v} ${v} ${v})`
                : color,
          cells: Uint32Array.from(bk.cells),
        };
      });
    };

    const draw = (t: number) => {
      pointer.sx += (pointer.x - pointer.sx) * 0.18;
      pointer.sy += (pointer.y - pointer.sy) * 0.18;

      ctx.clearRect(0, 0, w, h);
      const maxR = size * 0.5;
      // Keep the wave subtle (stronger wave = blurrier picture), especially on phones.
      const wave = narrow ? 0.08 : 0.14;

      // One path + one fill per color group: far faster than a fill per dot.
      for (const group of groups) {
        ctx.fillStyle = group.fill;
        ctx.beginPath();
        for (let j = 0; j < group.cells.length; j++) {
          const i = group.cells[j];
          const d = dark[i];
          if (d < 0.02) continue;
          const c = i % cols;
          const r = (i - c) / cols;
          let x = c * size + size / 2;
          let y = r * size + size / 2;
          let rad = d * maxR;

          if (animate) {
            // A slow wave rolling through the image, so it gently breathes.
            rad *= 1 - wave + wave * Math.sin(x * 0.018 + y * 0.011 + t * 0.0009) * Math.cos(y * 0.016 - t * 0.0006);

            const dx = x - pointer.sx;
            const dy = y - pointer.sy;
            const dist2 = dx * dx + dy * dy;
            if (dist2 < LENS * LENS) {
              const dist = Math.sqrt(dist2) || 1;
              const k = 1 - dist / LENS;
              const e = k * k;
              rad *= 1 + e * 0.9; // swell…
              x += (dx / dist) * e * 12; // …and part around the cursor
              y += (dy / dist) * e * 12;
            }
          }

          if (rad < 0.35) continue;
          ctx.moveTo(x + rad, y);
          ctx.arc(x, y, rad, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    img.onload = () => {
      loaded = true;
      sample();
      if (animate) raf = requestAnimationFrame(loop);
      else draw(0);
    };

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!loaded) return;
        sample();
        if (!animate) draw(0);
      }, 120);
    };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -1e4;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      img.onload = null;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [src, cell, focusX, focusY, color, tone, mobileBreakpoint, mobileCell]);

  return <canvas className="dot-bg" ref={ref} aria-hidden="true" />;
}
