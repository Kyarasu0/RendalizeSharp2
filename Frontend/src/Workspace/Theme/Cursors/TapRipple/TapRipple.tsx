import { useEffect, useRef, useState } from "react";
import styles from "./TapRipple.module.css";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const MAX_RIPPLES = 8;

// クリックやタップした場所に、波紋を出す(タッチでも使える)
export const TapRipple = () => {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextIdRef = useRef(0);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const ripple = { id: nextIdRef.current++, x: event.clientX, y: event.clientY };
      setRipples((current) => [...current.slice(-(MAX_RIPPLES - 1)), ripple]);
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  return (
    <div className={styles.layer} aria-hidden="true">
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className={styles.ripple}
          style={{ left: ripple.x, top: ripple.y }}
          onAnimationEnd={() => setRipples((current) => current.filter((item) => item.id !== ripple.id))}
        />
      ))}
    </div>
  );
};
