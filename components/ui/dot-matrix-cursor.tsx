import { useEffect, useRef } from "react";

type Point = { x: number; y: number };

/** Local dot lattice with the template's pointer repulsion and expanding click wave. */
export default function DotMatrixCursor() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const enabled = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
    const cell = 9;
    let pointer: Point | null = null;
    let center: Point = { x: 0, y: 0 };
    let strength = 0;
    let waves: (Point & { time: number })[] = [];
    let frame = 0;
    let last = 0;
    function resize() {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(innerWidth * dpr);
      canvas.height = Math.round(innerHeight * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (pointer || waves.length) wake();
    }
    function draw(now: number) {
      frame = 0;
      const dt = Math.min(now - last, 64);
      last = now;
      ctx!.clearRect(0, 0, innerWidth, innerHeight);
      strength += ((pointer ? 1 : 0) - strength) * (1 - Math.exp(-dt / 120));
      if (pointer) {
        const follow = 1 - Math.exp(-dt / 65);
        center.x += (pointer.x - center.x) * follow;
        center.y += (pointer.y - center.y) * follow;
      }
      function field(origin: Point, age?: number) {
        const radius = age === undefined ? 6 : age * 34 / 1000;
        const reach = (radius + 2) * cell;
        ctx!.fillStyle = "#1474cd";
        for (let x = Math.ceil((origin.x - reach) / cell) * cell; x <= origin.x + reach; x += cell) {
          for (let y = Math.ceil((origin.y - reach) / cell) * cell; y <= origin.y + reach; y += cell) {
            const dx = (x - origin.x) / cell, dy = (y - origin.y) / cell;
            const d = Math.hypot(dx, dy) || .001;
            const f = age === undefined
              ? Math.pow(Math.max(0, 1 - d / 6), 2) * strength
              : Math.exp(-Math.pow((d - radius) / .9, 2)) * (1 - age / 950);
            if (f < .025) continue;
            ctx!.globalAlpha = f * .58;
            ctx!.beginPath();
            ctx!.arc(x + dx / d * f * cell * 1.4, y + dy / d * f * cell * 1.4, 1.2 + f, 0, Math.PI * 2);
            ctx!.fill();
          }
        }
      }
      if (strength > .01) field(center);
      waves = waves.filter(w => now - w.time < 950);
      waves.forEach(w => field(w, now - w.time));
      ctx!.globalAlpha = 1;
      if (waves.length || (!pointer && strength > .01) || (pointer && (strength < .995 || Math.hypot(center.x-pointer.x,center.y-pointer.y) > .2))) wake();
    }
    function wake() { if (!frame) frame = requestAnimationFrame(draw); }
    function move(e: PointerEvent) {
      if (!enabled.matches || e.pointerType !== "mouse") return;
      pointer = { x: e.clientX, y: e.clientY };
      if (strength < .01) center = { ...pointer };
      wake();
    }
    function ripple(e: PointerEvent) {
      if (!enabled.matches || e.pointerType !== "mouse" || e.button !== 0) return;
      waves = [...waves.slice(-3), { x:e.clientX, y:e.clientY, time:performance.now() }];
      wake();
    }
    function leave(e: PointerEvent) {
      if (!e.relatedTarget && pointer) { pointer = null; wake(); }
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0; pointer = null; waves = []; strength = 0;
      ctx!.clearRect(0, 0, innerWidth, innerHeight);
    }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", ripple);
    window.addEventListener("pointerout", leave);
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", reset);
    enabled.addEventListener("change", reset);
    return () => {
      reset();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", ripple);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
      enabled.removeEventListener("change", reset);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full" />;
}
