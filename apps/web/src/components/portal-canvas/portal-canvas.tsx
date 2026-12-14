'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { createPortalRenderer, type PortalRenderer } from '@/shared/portal/portal-renderer';
import { PORTAL_PALETTE, WINDOW_PALETTE } from '@/shared/portal/portal-shader';
import './portal-canvas.styles.css';

export type PortalCanvasProps = {
  palette?: 'portal' | 'window';
  glow?: number;
  animate?: boolean;
  fps?: number;
  speed?: number;
  resolution?: number;
  className?: string;
  style?: CSSProperties;
};

const PALETTES = { portal: PORTAL_PALETTE, window: WINDOW_PALETTE };

type LoopOptions = {
  renderer: PortalRenderer;
  canvas: HTMLCanvasElement;
  animate: boolean;
  fps: number;
  speed: number;
  glowRef: { current: number };
};

function startLoop({ renderer, canvas, animate, fps, speed, glowRef }: LoopOptions) {
  let frame = 0;
  let last = 0;
  let visible = true;
  let glow = glowRef.current;
  const started = performance.now();

  const draw = (now: number) => {
    glow += (glowRef.current - glow) * 0.08;
    renderer.render(((now - started) / 1000) * speed, glow);
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (visible && now - last >= 1000 / fps) {
      last = now;
      draw(now);
    }
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
  });
  observer.observe(canvas);

  draw(started);
  if (animate) {
    frame = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}

export function PortalCanvas({
  palette = 'window',
  glow = 0,
  animate = true,
  fps = 30,
  speed = 1,
  resolution = 0.5,
  className = '',
  style,
}: PortalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef(glow);

  useEffect(() => {
    glowRef.current = glow;
  }, [glow]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = canvas ? createPortalRenderer(canvas, PALETTES[palette]) : null;
    if (!canvas || !renderer) {
      return;
    }

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio, 1.5) * resolution;
      renderer.resize(
        Math.max(1, Math.round(canvas.clientWidth * scale)),
        Math.max(1, Math.round(canvas.clientHeight * scale)),
      );
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    resize();
    canvas.dataset.ready = 'true';

    const stop = startLoop({ renderer, canvas, animate, fps, speed, glowRef });
    return () => {
      stop();
      sizes.disconnect();
      renderer.dispose();
    };
  }, [palette, animate, fps, speed, resolution]);

  return (
    <canvas
      ref={canvasRef}
      className={`portal-canvas ${className}`.trim()}
      data-palette={palette}
      aria-hidden="true"
      data-testid="portal-canvas"
      style={style}
    />
  );
}
