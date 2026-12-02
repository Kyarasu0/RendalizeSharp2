import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { isPointerNear } from "./isPointerNear";

// カーソル(タッチを含む)が、ref の要素に近いかどうか(要素がまだなければ、近くないとする)
export const usePointerNear = <T extends HTMLElement>(
  distancePx: number,
): { ref: RefObject<T | null>; isNear: boolean } => {
  const ref = useRef<T>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const update = (event: PointerEvent) => {
      const box = ref.current?.getBoundingClientRect();
      setIsNear(
        box
          ? isPointerNear(box, event.clientX, event.clientY, distancePx)
          : false,
      );
    };

    window.addEventListener("pointermove", update);
    window.addEventListener("pointerdown", update);

    return () => {
      window.removeEventListener("pointermove", update);
      window.removeEventListener("pointerdown", update);
    };
  }, [distancePx]);

  return { ref, isNear };
};
