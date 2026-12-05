import { useEffect, useRef } from "react";
import styles from "./Marker.module.css";

// ボタンやリンクの上では、書かない
const INTERACTIVE = "button, a, input, textarea, select, [contenteditable], [role=dialog]";
const FALLBACK_COLOR = "#ffd43b";

// マーカー(左ボタンを押しながら動かすと、線が引ける。右クリックで、全部消える)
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

    const isInteractive = (target: EventTarget | null) => target instanceof Element && !!target.closest(INTERACTIVE);

    const handlePointerDown = (event: PointerEvent) => {
      if (isInteractive(event.target)) return;

      // 右クリックで、書いた線を消す
      if (event.button === 2) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      if (event.button !== 0) return;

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
    };

    // 書いている間は、文字を選択しない(押した瞬間の選択と、動かしたときの選択、どちらも止める)
    const handleMouseDown = (event: MouseEvent) => {
      if (event.button === 0 && !isInteractive(event.target)) {
        event.preventDefault();
        window.getSelection()?.removeAllRanges();
      }
    };
    const handleSelectStart = (event: Event) => {
      if (isDrawing) event.preventDefault();
    };

    // 右クリックのメニューは、出さない(消すために使う)
    const handleContextMenu = (event: MouseEvent) => {
      if (!isInteractive(event.target)) event.preventDefault();
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("selectstart", handleSelectStart);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("selectstart", handleSelectStart);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
};
