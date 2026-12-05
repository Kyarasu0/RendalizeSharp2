import { useEffect, useRef, useState } from "react";
import styles from "./TapRipple.module.css";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const MAX_RIPPLES = 8;

// 入力欄やエディタの中では、文字の選択をじゃましない
const EDITABLE = "input, textarea, select, [contenteditable], .cm-editor";

const isEditable = (target: EventTarget | null) => {
  const element = target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
  return !!element?.closest(EDITABLE);
};

// クリックやタップした場所に、波紋を出す(タッチでも使える)。連続タップや長押しで、文字を選択しない
export const TapRipple = () => {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextIdRef = useRef(0);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const ripple = { id: nextIdRef.current++, x: event.clientX, y: event.clientY };
      setRipples((current) => [...current.slice(-(MAX_RIPPLES - 1)), ripple]);
    };

    let lastPointerType = "mouse";
    const rememberPointerType = (event: PointerEvent) => {
      lastPointerType = event.pointerType;
    };
    // ダブルクリック(連続タップ)で、単語が選択されるのを止める
    const handleMouseDown = (event: MouseEvent) => {
      if (event.detail > 1 && !isEditable(event.target)) event.preventDefault();
    };
    // タッチ(長押しなど)で、選択が始まるのを止める
    const handleSelectStart = (event: Event) => {
      if (lastPointerType === "touch" && !isEditable(event.target)) event.preventDefault();
    };

    window.addEventListener("pointerdown", rememberPointerType, true);
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("selectstart", handleSelectStart);
    return () => {
      window.removeEventListener("pointerdown", rememberPointerType, true);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("selectstart", handleSelectStart);
    };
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
