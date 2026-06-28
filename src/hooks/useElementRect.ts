import { useEffect, useState, type RefObject } from "react";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const ZERO: Rect = { x: 0, y: 0, width: 0, height: 0 };

/**
 * 监听元素位置与尺寸，自动响应滚动/resize
 */
export function useElementRect(
  ref: RefObject<HTMLElement | null>,
  enabled = true
): Rect {
  const [rect, setRect] = useState<Rect>(ZERO);

  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const r = el.getBoundingClientRect();
      setRect({
        x: r.left + window.scrollX,
        y: r.top + window.scrollY,
        width: r.width,
        height: r.height,
      });
    };

    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [ref, enabled]);

  return rect;
}
