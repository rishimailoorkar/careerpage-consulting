import { useEffect, useRef } from "react";
import { motion, useSpring, type SpringOptions } from "motion/react";

const spring = { stiffness: 360, damping: 35 };

export function Spotlight({ size = 160, springOptions = spring }: {
  size?: number;
  springOptions?: SpringOptions;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, springOptions);
  const y = useSpring(0, springOptions);

  useEffect(() => {
    const layer = ref.current!;
    const enabled = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
    let visible = false;
    function hide() {
      visible = false;
      layer.style.opacity = "0";
    }
    function move(event: PointerEvent) {
      if (!enabled.matches || event.pointerType !== "mouse") return hide();
      const left = event.clientX - size / 2;
      const top = event.clientY - size / 2;
      if (!visible) {
        x.jump(left);
        y.jump(top);
        layer.style.opacity = "1";
        visible = true;
      } else {
        x.set(left);
        y.set(top);
      }
    }
    function leave(event: PointerEvent) {
      if (!event.relatedTarget) hide();
    }
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerout", leave, options);
    window.addEventListener("blur", hide, options);
    enabled.addEventListener("change", hide, options);
    return () => controller.abort();
  }, [x, y, size]);

  return <motion.div ref={ref} aria-hidden="true" className="cursor-spotlight"
    style={{ x, y, width: size, height: size }} />;
}
