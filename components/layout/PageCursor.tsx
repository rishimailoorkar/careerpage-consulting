import { useEffect, useRef } from 'react';

const DOT_SIZE = 12;
const MAX_BUTTON_WIDTH = 560;
const MAX_BUTTON_HEIGHT = 68;

export default function PageCursor() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = layer.current;
    if (!root) return;
    const blob = root.firstElementChild as HTMLSpanElement | null;
    if (!blob) return;

    const media = matchMedia(
      '(any-pointer: fine) and (any-hover: hover) and (prefers-reduced-motion: no-preference) and (forced-colors: none)'
    );

    let frame = 0;
    let last = 0;
    let visible = false;
    let snapped = false;
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let goalX = 0;
    let goalY = 0;
    let width = DOT_SIZE;
    let height = DOT_SIZE;
    let goalWidth = DOT_SIZE;
    let goalHeight = DOT_SIZE;
    let targetRadius = '999px';

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      visible = false;
      snapped = false;
      root!.hidden = true;
      for (const particle of root!.querySelectorAll('i')) {
        particle.remove();
      }
    }

    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;

      // Critically/over-damped spring (48 > 2*sqrt(470)) avoids overshoot outside buttons.
      const steps = Math.ceil(dt / 0.008) || 1;
      const step = dt / steps;
      for (let i = 0; i < steps; i++) {
        vx += ((goalX - x) * 470 - vx * 48) * step;
        vy += ((goalY - y) * 470 - vy * 48) * step;
        x += vx * step;
        y += vy * step;
      }

      const ease = 1 - Math.exp(-dt * 24);
      width += (goalWidth - width) * ease;
      height += (goalHeight - height) * ease;

      const delta =
        Math.abs(goalX - x) +
        Math.abs(goalY - y) +
        Math.abs(goalWidth - width) +
        Math.abs(goalHeight - height) +
        Math.hypot(vx, vy);

      if (delta <= 0.15) {
        x = goalX;
        y = goalY;
        width = goalWidth;
        height = goalHeight;
        vx = 0;
        vy = 0;
        frame = 0;
      } else {
        frame = requestAnimationFrame(tick);
      }

      const isDot = !snapped && goalWidth === DOT_SIZE && goalHeight === DOT_SIZE;
      const stretch = isDot ? Math.min(Math.hypot(vx, vy) / 2200, 0.45) : 0;
      const angle = stretch > 0 ? Math.atan2(vy, vx) : 0;

      blob!.style.width = `${width}px`;
      blob!.style.height = `${height}px`;
      blob!.style.borderRadius = targetRadius;
      blob!.style.transform =
        stretch > 0
          ? `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${angle}rad) scale(${1 + stretch},${1 / (1 + stretch)}) rotate(${-angle}rad)`
          : `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
    }

    function isNativeTarget(e: PointerEvent): boolean {
      return (
        e.target instanceof Element &&
        e.target.closest('[data-native-cursor]') !== null
      );
    }

    function move(e: PointerEvent) {
      if (!media.matches || e.pointerType !== 'mouse' || isNativeTarget(e)) {
        if (visible) stop();
        return;
      }

      const el = e.target instanceof Element ? e.target : null;
      const dotOnly = el?.closest('[data-cursor-dot]') !== null;
      const target =
        !dotOnly && el ? el.closest('a[href],button:not(:disabled)') : null;
      const box = target?.getBoundingClientRect();

      const canSnap =
        Boolean(box) &&
        box!.width <= MAX_BUTTON_WIDTH &&
        box!.height <= MAX_BUTTON_HEIGHT;

      if (target && box && canSnap) {
        const isNavPill = target.hasAttribute('data-cursor-pill');
        snapped = true;
        goalX = box.left + box.width / 2;
        goalY = box.top + box.height / 2;
        goalWidth = isNavPill ? box.width + 16 : box.width;
        goalHeight = isNavPill ? box.height + 10 : box.height;
        const computedRadius = getComputedStyle(target).borderRadius;
        targetRadius =
          isNavPill || !computedRadius || computedRadius === '0px'
            ? '999px'
            : computedRadius;
      } else {
        snapped = false;
        goalX = e.clientX;
        goalY = e.clientY;
        goalWidth = DOT_SIZE;
        goalHeight = DOT_SIZE;
        targetRadius = '999px';
      }

      if (!visible) {
        visible = true;
        x = e.clientX;
        y = e.clientY;
        width = DOT_SIZE;
        height = DOT_SIZE;
        vx = 0;
        vy = 0;
        root!.hidden = false;
      }

      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    function burst(e: PointerEvent) {
      if (
        isNativeTarget(e) ||
        !visible ||
        !media.matches ||
        e.pointerType !== 'mouse' ||
        e.button !== 0
      ) {
        return;
      }
      for (let i = 0; i < 8; i++) {
        const particle = document.createElement('i');
        particle.style.left = `${e.clientX}px`;
        particle.style.top = `${e.clientY}px`;
        root!.appendChild(particle);
        const angle = (i * Math.PI) / 4;
        const distance = 19 + Math.random() * 13;
        const animation = particle.animate(
          [
            { transform: 'scale(1)', opacity: 1 },
            {
              transform: `translate(${Math.cos(angle) * distance}px,${Math.sin(angle) * distance}px) scale(.3)`,
              opacity: 0,
            },
          ],
          { duration: 340, easing: 'ease-out' }
        );
        animation.onfinish = () => particle.remove();
      }
    }

    function leave(e: PointerEvent) {
      if (!e.relatedTarget) stop();
    }

    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true };
    window.addEventListener('pointermove', move, options);
    window.addEventListener('pointerdown', burst, options);
    window.addEventListener('pointerout', leave, options);
    window.addEventListener('blur', stop, options);
    window.addEventListener('scroll', stop, { ...options, capture: true });
    window.addEventListener('keydown', stop, options);
    document.addEventListener('visibilitychange', stop, options);
    media.addEventListener('change', stop, options);

    return () => {
      listeners.abort();
      stop();
    };
  }, []);

  return (
    <div ref={layer} className="magnetic-layer" hidden aria-hidden="true">
      <span />
    </div>
  );
}
