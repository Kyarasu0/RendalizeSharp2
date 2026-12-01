import { useEffect, useRef } from "react";
import styles from "./Laser.module.css";

// レーザーポインター(カーソルの場所に、赤い点を出す。マウスのカーソルは隠す)
export const Laser = () => {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // ボタンの上では、自分で指定したカーソル(指の形)が出る
    document.body.style.cursor = "none";

    const handlePointerMove = (event: PointerEvent) => {
      const dot = dotRef.current;
      if (!dot) return;

      dot.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      dot.style.opacity = "1";
    };

    window.addEventListener("pointermove", handlePointerMove);

    return () => {
      document.body.style.cursor = "";
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return <div ref={dotRef} className={styles.dot} aria-hidden="true" />;
};
