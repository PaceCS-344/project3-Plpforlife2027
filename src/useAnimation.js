import { useEffect, useRef } from "react";

// Runs draw(seconds) every frame while the element is on screen.
// With reduced motion on, it draws one still frame instead.
export default function useAnimation(ref, draw) {
  const latest = useRef(draw);

  useEffect(() => {
    latest.current = draw;
  });

  useEffect(() => {
    const el = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;

    const tick = (now) => {
      latest.current(now / 1000);
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (motion.matches) latest.current(2.4);
      else if (visible) frame = requestAnimationFrame(tick);
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const sized = new ResizeObserver(() => {
      if (motion.matches) latest.current(2.4);
    });
    seen.observe(el);
    sized.observe(el);
    motion.addEventListener("change", update);

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      motion.removeEventListener("change", update);
    };
  }, [ref]);
}
