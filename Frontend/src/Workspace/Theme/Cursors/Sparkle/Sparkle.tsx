import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import styles from "./Sparkle.module.css";

interface Spark {
  id: number;
  x: number;
  y: number;
}

const MAX_SPARKS = 24;
// この距離(px)だけ動くたびに、1つ出す
const SPARK_DISTANCE_PX = 28;

// カーソルが動いた跡に、きらきらを残す
export const Sparkle = () => {
  const [sparks, setSparks] = useState<Spark[]>([]);
  const nextIdRef = useRef(0);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const last = lastPointRef.current;
      if (last && Math.hypot(event.clientX - last.x, event.clientY - last.y) < SPARK_DISTANCE_PX) return;

      lastPointRef.current = { x: event.clientX, y: event.clientY };
      const spark = { id: nextIdRef.current++, x: event.clientX, y: event.clientY };
      setSparks((current) => [...current.slice(-(MAX_SPARKS - 1)), spark]);
    };

    window.addEventListener("pointermove", handlePointerMove);
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  return (
    <div className={styles.layer} aria-hidden="true">
      {sparks.map((spark) => (
        <Sparkles
          key={spark.id}
          className={styles.spark}
          style={{ left: spark.x, top: spark.y }}
          onAnimationEnd={() => setSparks((current) => current.filter((item) => item.id !== spark.id))}
        />
      ))}
    </div>
  );
};
