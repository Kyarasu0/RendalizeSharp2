import { useEffect, useRef } from "react";
import styles from "./Marker.module.css";

// ボタンやリンクの上では、書かない
const INTERACTIVE = "button, a, input, textarea, select, [contenteditable], [role=dialog]";
const FALLBACK_COLOR = "#ffd43b";
const HOLD_MS = 2500;
const FADE_MS = 700;

// マーカー(ボタンを押しながらカーソルを動かすと、線が引ける。少しすると消える)
export const Marker = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let isDrawing = false;
    let last: { x: number; y: number } | null = null;
    let fadeTimer = 0;
    let clearTimer = 0;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || (event.target instanceof Element && event.target.closest(INTERACTIVE))) return;

      window.clearTimeout(fadeTimer);
      window.clearTimeout(clearTimer);
      canvas.style.opacity = "1";
      isDrawing = true;
      last = { x: event.clientX, y: event.clientY };
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!isDrawing || !last) return;

      // 色は、パレットの yellow を使う
      context.strokeStyle = getComputedStyle(canvas).getPropertyValue("--color-yellow").trim() || FALLBACK_COLOR;
      context.lineWidth = 14;
      context.lineCap = "round";
      context.globalAlpha = 0.75;
      context.beginPath();
      context.moveTo(last.x, last.y);
      context.lineTo(event.clientX, event.clientY);
      context.stroke();
      last = { x: event.clientX, y: event.clientY };
    };

    const handlePointerUp = () => {
      if (!isDrawing) return;

      isDrawing = false;
      last = null;
      fadeTimer = window.setTimeout(() => {
        canvas.style.opacity = "0";
        clearTimer = window.setTimeout(() => context.clearRect(0, 0, canvas.width, canvas.height), FADE_MS);
      }, HOLD_MS);
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(clearTimer);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
};
