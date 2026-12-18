import { useEffect, useRef } from "react";
import type { Session } from "@/engine";
import { toBars } from "./waveform";

const BAR = 3;
const GAP = 3;
const HEIGHT = 56;

/**
 * Your typing as a sound wave: one bar per key, taller when quicker. Drawn on
 * a canvas, because hundreds of elements would slow typing down.
 */
export function WaveformStrip({ session }: { session: Session | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keystrokes = session?.keystrokes;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const width = canvas.clientWidth;
      const scale = window.devicePixelRatio || 1;
      if (canvas.width !== width * scale) {
        canvas.width = width * scale;
        canvas.height = HEIGHT * scale;
      }
      const context = canvas.getContext("2d");
      if (!context) return;
      const styles = getComputedStyle(canvas);
      const colors = {
        right: styles.getPropertyValue("--sonic"),
        wrong: styles.getPropertyValue("--mistake"),
        rest: styles.getPropertyValue("--border"),
      };
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, width, HEIGHT);
      context.fillStyle = colors.rest;
      context.fillRect(0, HEIGHT - 1, width, 1);

      const count = Math.floor(width / (BAR + GAP));
      const bars = toBars(keystrokes ?? [], count);
      bars.forEach((bar, i) => {
        const x = width - (bars.length - i) * (BAR + GAP) + GAP;
        const height = Math.max(bar.height * HEIGHT, BAR);
        // Older bars fade towards the left edge.
        context.globalAlpha = 0.25 + 0.75 * ((x / width) ** 0.6);
        context.fillStyle = bar.wrong ? colors.wrong : colors.right;
        context.beginPath();
        context.roundRect(x, HEIGHT - height, BAR, height, BAR / 2);
        context.fill();
      });
      context.globalAlpha = 1;
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    // Light, dark and each theme use other colours.
    const themes = new MutationObserver(draw);
    themes.observe(document.documentElement, { attributeFilter: ["class", "data-theme"] });
    return () => {
      observer.disconnect();
      themes.disconnect();
    };
  }, [keystrokes]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="block w-full"
      style={{ height: HEIGHT }}
    />
  );
}
