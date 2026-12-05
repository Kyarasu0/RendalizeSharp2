import { useEffect, useRef } from "react";
import styles from "./Glow.module.css";

// スポットライト(画面全体を少し暗くして、カーソルの周りだけ明るくする)
export const Glow = () => {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const spotlight = spotlightRef.current;
      if (!spotlight) return;

      spotlight.style.setProperty("--spot-x", `${event.clientX}px`);
      spotlight.style.setProperty("--spot-y", `${event.clientY}px`);
      spotlight.style.opacity = "1";
    };
    // 画面の外に出たら、暗くするのをやめる
    const handlePointerLeave = () => {
      if (spotlightRef.current) spotlightRef.current.style.opacity = "0";
    };

    window.addEventListener("pointermove", handlePointerMove);
    document.documentElement.addEventListener("pointerleave", handlePointerLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  return <div ref={spotlightRef} className={styles.spotlight} aria-hidden="true" />;
};
