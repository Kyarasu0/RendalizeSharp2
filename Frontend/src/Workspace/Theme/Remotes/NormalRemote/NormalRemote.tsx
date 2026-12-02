import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  MousePointer2,
  Moon,
  Pencil,
  Presentation,
  Sun,
} from "lucide-react";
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
  onSwitchMode,
  onExportPdf,
  onExportPptx,
  isExporting,
  cursorOptions,
  cursorName,
  onSelectCursor,
  onToggleAltPalette,
  isAltPalette,
  currentIndex,
  pageCount,
}: RemoteProps) => {
  const remoteRef = useRef<HTMLElement>(null);
  const [isPointerClose, setIsPointerClose] = useState(false);
  const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false);
  const [isCursorMenuOpen, setIsCursorMenuOpen] = useState(false);

  // カーソル(タッチを含む)の位置を見て、近いかどうかを決める
  useEffect(() => {
    const updateCloseness = (event: PointerEvent) => {
      const box = remoteRef.current?.getBoundingClientRect();
      if (box)
        setIsPointerClose(
          isPointerNear(box, event.clientX, event.clientY, NEAR_DISTANCE_PX),
        );
    };

    window.addEventListener("pointermove", updateCloseness);
    window.addEventListener("pointerdown", updateCloseness);

    return () => {
      window.removeEventListener("pointermove", updateCloseness);
      window.removeEventListener("pointerdown", updateCloseness);
    };
  }, []);

  // メニューを開いている間は、リモコンを隠さない。外を押すか、Esc で閉じる
  useEffect(() => {
    if (!isCursorMenuOpen) return;

    const closeOnOutside = (event: PointerEvent) => {
      if (!remoteRef.current?.contains(event.target as Node))
        setIsCursorMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsCursorMenuOpen(false);
    };

    window.addEventListener("pointerdown", closeOnOutside);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("pointerdown", closeOnOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isCursorMenuOpen]);

  const selectCursor = (name: string | null) => {
    onSelectCursor(name);
    setIsCursorMenuOpen(false);
  };

  const isVisible = isPointerClose || hasKeyboardFocus || isCursorMenuOpen;

  return (
    <nav
      ref={remoteRef}
      className={isVisible ? styles.visibleRemote : styles.hiddenRemote}
      aria-label="スライドの操作"
      data-print="hide"
      // キーボードで選んだときも、見えるようにする(クリックで残ったフォーカスでは見せ続けない)
      onFocus={(event) =>
        setHasKeyboardFocus(event.target.matches(":focus-visible"))
      }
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

      {cursorOptions.length > 0 && (
        <div className={styles.cursorMenuArea}>
          <button
            type="button"
            className={styles.button}
            aria-label={`カーソルを選ぶ(いま: ${cursorName ?? "なし"})`}
            aria-haspopup="listbox"
            aria-expanded={isCursorMenuOpen}
            title={cursorName ?? "なし"}
            onClick={() => setIsCursorMenuOpen((current) => !current)}
          >
            <MousePointer2 aria-hidden="true" />
          </button>

          {isCursorMenuOpen && (
            <ul
              className={styles.cursorMenu}
              role="listbox"
              aria-label="カーソル"
            >
              {[null, ...cursorOptions].map((name) => (
                <li key={name ?? "none"} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={name === cursorName}
                    className={
                      name === cursorName
                        ? styles.activeCursorOption
                        : styles.cursorOption
                    }
                    onClick={() => selectCursor(name)}
                  >
                    <span className={styles.cursorCheck}>
                      {name === cursorName && <Check aria-hidden="true" />}
                    </span>
                    {name ?? "なし"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {onToggleAltPalette && (
        <button
          type="button"
          className={styles.button}
          aria-label="明るさ(色)を切り替える"
          onClick={onToggleAltPalette}
        >
          {isAltPalette ? (
            <Sun aria-hidden="true" />
          ) : (
            <Moon aria-hidden="true" />
          )}
        </button>
      )}

      <button
        type="button"
        className={styles.button}
        aria-label="エディタを開く"
        onClick={onOpenEditor}
      >
        <Pencil aria-hidden="true" />
      </button>

      <button
        type="button"
        className={styles.button}
        aria-label="Web モードで見る"
        title="Web モードで見る"
        onClick={onSwitchMode}
      >
        <Globe aria-hidden="true" />
      </button>

      <button
        type="button"
        className={styles.button}
        aria-label="PDF にする(印刷から保存)"
        onClick={onExportPdf}
      >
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
