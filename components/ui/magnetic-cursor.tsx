import { useEffect, useRef } from "react";

export default function MagneticCursor() {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = layer.current!;
    const blob = root.firstElementChild as HTMLSpanElement;
    const media = matchMedia("(any-pointer: fine) and (any-hover: hover) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
    let frame = 0, last = 0, visible = false;
    let x = 0, y = 0, vx = 0, vy = 0, goalX = 0, goalY = 0;
    let width = 12, height = 12, goalWidth = 12, goalHeight = 12;
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      visible = false;
      root.hidden = true;

      for (const particle of root.querySelectorAll("i")) particle.remove();
    }
    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, .032);
      last = now;
      // Damped spring integrated in small steps, independent of display refresh rate.
      const steps = Math.ceil(dt / .008) || 1;
      const step = dt / steps;
      for (let i = 0; i < steps; i++) {
        vx += ((goalX - x) * 470 - vx * 35) * step;
        vy += ((goalY - y) * 470 - vy * 35) * step;
        x += vx * step;
        y += vy * step;
      }
      const ease = 1 - Math.exp(-dt * 22);
      width += (goalWidth - width) * ease;
      height += (goalHeight - height) * ease;
      const stretch = Math.min(Math.hypot(vx, vy) / 2200, .55);
      const angle = Math.atan2(vy, vx);
      blob.style.width = width + "px";
      blob.style.height = height + "px";
      blob.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${angle}rad) scale(${1+stretch},${1/(1+stretch)}) rotate(${-angle}rad)`;
      const unsettled = Math.abs(goalX-x)+Math.abs(goalY-y)+Math.abs(goalWidth-width)+Math.abs(goalHeight-height)+Math.hypot(vx,vy) > .15;
      frame = unsettled ? requestAnimationFrame(tick) : 0;
    }
    const nativeTarget = (e: PointerEvent) => e.target instanceof Element && e.target.closest("[data-native-cursor]");
    function move(e: PointerEvent) {
      if (!media.matches || e.pointerType !== "mouse" || nativeTarget(e)) { if (visible) stop(); return; }
      const target = e.target instanceof Element ? e.target.closest("a[href],button:not(:disabled)") : null;
      const box = target?.getBoundingClientRect();
      goalX = box ? box.left + box.width / 2 + (e.clientX-box.left-box.width/2)*.18 : e.clientX;
      goalY = box ? box.top + box.height / 2 + (e.clientY-box.top-box.height/2)*.18 : e.clientY;
      goalWidth = box ? Math.min(box.width + 10, 190) : 12;
      goalHeight = box ? Math.min(box.height + 8, 58) : 12;
      if (!visible) {
        visible = true; x = e.clientX; y = e.clientY; width = height = 12; vx = vy = 0;
        root.hidden = false;

      }
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    }
    function burst(e: PointerEvent) {
      if (nativeTarget(e) || !visible || !media.matches || e.pointerType !== "mouse" || e.button !== 0) return;
      for (let i = 0; i < 8; i++) {
        const particle = document.createElement("i");
        particle.style.left = e.clientX + "px";
        particle.style.top = e.clientY + "px";
        root.appendChild(particle);
        const angle = i * Math.PI / 4;
        const distance = 19 + Math.random()*13;
        const animation = particle.animate([{transform:"scale(1)",opacity:1},{transform:`translate(${Math.cos(angle)*distance}px,${Math.sin(angle)*distance}px) scale(.3)`,opacity:0}], {duration:340,easing:"ease-out"});
        animation.onfinish = () => particle.remove();
      }
    }
    function leave(e: PointerEvent) { if (!e.relatedTarget) stop(); }
    const listeners = new AbortController();
    const options = {signal:listeners.signal, passive:true};
    window.addEventListener("pointermove",move,options);
    window.addEventListener("pointerdown",burst,options);
    window.addEventListener("pointerout",leave,options);
    window.addEventListener("blur",stop,options);
    window.addEventListener("scroll",stop,{...options,capture:true});
    window.addEventListener("keydown",stop,options);
    document.addEventListener("visibilitychange",stop,options);
    media.addEventListener("change",stop,options);
    return () => { listeners.abort(); stop(); };
  }, []);
  return <div ref={layer} className="magnetic-layer" hidden aria-hidden="true"><span /></div>;
}

