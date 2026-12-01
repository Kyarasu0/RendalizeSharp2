import { useEffect, useRef } from "react";
import styles from "./Glow.module.css";

// カーソルの周りを、ふんわり光らせる
export const Glow = () => {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const glow = glowRef.current;
      if (!glow) return;

      glow.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      glow.style.opacity = "1";
    };

    window.addEventListener("pointermove", handlePointerMove);
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  return <div ref={glowRef} className={styles.glow} aria-hidden="true" />;
};
