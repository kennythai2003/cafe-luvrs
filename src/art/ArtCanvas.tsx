import { useEffect, useRef, useState } from "react";
import type { Env, Layer } from "./anidoodle/core";

// A piece of code-drawn art: a pure function of (frame, env), authored in W x H logical units.
// `end` is the frame on which the painting is finished; frames past it hold the final image.
export interface Piece {
  id: string;
  W: number;
  H: number;
  end: number;
  draw: (ctx: CanvasRenderingContext2D, frame: number, env: Env) => void;
  /** cap on device pixels per css pixel: dense oil paintings do not need retina resolution */
  maxDpr?: number;
}

const makeLayer = (w: number, h: number): Layer => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  return { canvas: c, ctx: c.getContext("2d")! };
};

// finished paintings, keyed by piece + device size: a second mount just blits the bitmap.
// They are also kept in localStorage (as webp), so a refresh does not repaint from scratch.
const finished = new Map<string, HTMLCanvasElement>();
// bump when any piece changes, so stale paintings are never shown
const STORE = "cafe-luvrs:art:v3:";
const remember = (key: string, c: HTMLCanvasElement) => {
  try {
    localStorage.setItem(STORE + key, c.toDataURL("image/webp", 0.86));
  } catch {
    /* quota or privacy mode: the in-memory cache still works */
  }
};
const recall = (key: string): string | null => {
  try {
    return localStorage.getItem(STORE + key);
  } catch {
    return null;
  }
};

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

interface Props {
  piece: Piece;
  /** paint itself stroke by stroke the first time it scrolls into view */
  animate?: boolean;
  /** frames per second while painting (the authored pace is 30) */
  fps?: number;
  className?: string;
  /** describes the picture for screen readers; omit for purely decorative art */
  label?: string;
  onDone?: () => void;
}

export function ArtCanvas({ piece, animate = false, fps = 30, className, label, onDone }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [cssW, setCssW] = useState(0);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCssW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!el || !cssW) return;
    const dpr = Math.min(piece.maxDpr ?? 2, window.devicePixelRatio || 1);
    // quantise the scale so a 1px resize does not throw away the cache
    const scale = Math.max(0.1, Math.round(((cssW * dpr) / piece.W) * 20) / 20);
    const DW = Math.round(piece.W * scale), DH = Math.round(piece.H * scale);
    el.width = DW;
    el.height = DH;
    const ctx = el.getContext("2d")!;
    const key = `${piece.id}@${DW}x${DH}`;
    const done = finished.get(key);
    if (done) {
      ctx.drawImage(done, 0, 0);
      onDone?.();
      return;
    }
    const saved = !animate || reducedMotion() ? recall(key) : null;
    if (saved) {
      const img = new Image();
      let alive = true;
      img.onload = () => {
        if (!alive) return;
        ctx.drawImage(img, 0, 0, DW, DH);
        const copy = makeLayer(DW, DH);
        copy.ctx.drawImage(img, 0, 0, DW, DH);
        finished.set(key, copy.canvas as HTMLCanvasElement);
        onDone?.();
      };
      img.src = saved;
      return () => {
        alive = false;
      };
    }
    const env: Env = { W: piece.W, H: piece.H, scale, canvas: makeLayer, cache: new Map() };
    const keep = () => {
      const copy = makeLayer(DW, DH);
      copy.ctx.drawImage(el, 0, 0);
      finished.set(key, copy.canvas as HTMLCanvasElement);
      remember(key, copy.canvas as HTMLCanvasElement);
      onDone?.();
    };

    let raf = 0;
    if (!animate || reducedMotion()) {
      // fast-forward to the finished painting in time-boxed slices: the pieces cache their finished
      // prefix, so jumping ahead only paints the new marks, and the main thread never stalls
      let f = 0;
      const jump = Math.max(4, Math.ceil(piece.end / 24));
      const slice = () => {
        const t0 = performance.now();
        while (f < piece.end && performance.now() - t0 < 12) {
          f = Math.min(piece.end, f + jump);
          piece.draw(ctx, f, env);
        }
        if (f >= piece.end) keep();
        else raf = requestAnimationFrame(slice);
      };
      raf = requestAnimationFrame(slice);
      return () => cancelAnimationFrame(raf);
    }

    let frame = 0;
    let last = 0;
    let started = false;
    const step = (t: number) => {
      if (t - last >= 1000 / fps) {
        last = t;
        piece.draw(ctx, frame, env);
        frame += 1;
        if (frame > piece.end) {
          keep();
          return;
        }
      }
      raf = requestAnimationFrame(step);
    };
    // start when visible, so a painting below the fold is not finished before anyone sees it
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) {
          started = true;
          raf = requestAnimationFrame(step);
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [piece.id, cssW, animate, fps]);

  return (
    <div ref={wrap} className={className} style={{ aspectRatio: `${piece.W} / ${piece.H}` }}>
      <canvas
        ref={canvas}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    </div>
  );
}
