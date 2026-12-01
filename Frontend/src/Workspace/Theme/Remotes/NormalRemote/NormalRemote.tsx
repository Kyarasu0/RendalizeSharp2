import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, FileText, Pencil, Presentation } from "lucide-react";
import type { RemoteProps } from "../../../../Core/ComponentTypes";
import { isPointerNear } from "../../../Functions/Interaction/isPointerNear";
import styles from "./NormalRemote.module.css";

// カーソルがリモコンからこの距離(px)以内にあるときだけ、リモコンを見せる
const NEAR_DISTANCE_PX = 120;

// スライドモードの操作盤(右上。カーソルが近いときだけ表示する)
export const NormalRemote = ({
  onPrevious,
  onNext,
  onOpenEditor,
  onExportPdf,
  onExportPptx,
  isExporting,
  currentIndex,
  pageCount,
}: RemoteProps) => {
  const remoteRef = useRef<HTMLElement>(null);
  const [isPointerClose, setIsPointerClose] = useState(false);
  const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false);

  // カーソル(タッチを含む)の位置を見て、近いかどうかを決める
  useEffect(() => {
    const updateCloseness = (event: PointerEvent) => {
      const box = remoteRef.current?.getBoundingClientRect();
      if (box) setIsPointerClose(isPointerNear(box, event.clientX, event.clientY, NEAR_DISTANCE_PX));
    };

    window.addEventListener("pointermove", updateCloseness);
    window.addEventListener("pointerdown", updateCloseness);

    return () => {
      window.removeEventListener("pointermove", updateCloseness);
      window.removeEventListener("pointerdown", updateCloseness);
    };
  }, []);

  const isVisible = isPointerClose || hasKeyboardFocus;

  return (
    <nav
      ref={remoteRef}
      className={isVisible ? styles.visibleRemote : styles.hiddenRemote}
      aria-label="スライドの操作"
      data-print="hide"
      // キーボードで選んだときも、見えるようにする(クリックで残ったフォーカスでは見せ続けない)
      onFocus={(event) => setHasKeyboardFocus(event.target.matches(":focus-visible"))}
      onBlur={() => setHasKeyboardFocus(false)}
    >
      <button
        type="button"
        className={styles.button}
        aria-label="前のページ"
        disabled={currentIndex <= 0}
        onClick={onPrevious}
      >
        <ChevronLeft aria-hidden="true" />
      </button>

      <span className={styles.counter}>
        {currentIndex + 1} / {pageCount}
      </span>

      <button
        type="button"
        className={styles.button}
        aria-label="次のページ"
        disabled={currentIndex >= pageCount - 1}
        onClick={onNext}
      >
        <ChevronRight aria-hidden="true" />
      </button>

      <button type="button" className={styles.button} aria-label="エディタを開く" onClick={onOpenEditor}>
        <Pencil aria-hidden="true" />
      </button>

      <button type="button" className={styles.button} aria-label="PDF にする(印刷から保存)" onClick={onExportPdf}>
        <FileText aria-hidden="true" />
      </button>

      <button
        type="button"
        className={styles.button}
        aria-label={isExporting ? "PPTX を作っています" : "PPTX にする"}
        disabled={isExporting}
        onClick={onExportPptx}
      >
        <Presentation aria-hidden="true" />
      </button>
    </nav>
  );
};
