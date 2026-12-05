import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Maximize,
  Minimize,
  MousePointer2,
  Moon,
  Pencil,
  Presentation,
  Sun,
} from "lucide-react";
import type { RemoteProps } from "../../../../Core/ComponentTypes";
import { ExpandButton } from "../../../Components/1-Atoms/18-ExpandButton/ExpandButton";
import { ZipMenu } from "../../../Components/2-Molecules/14-ZipMenu/ZipMenu";
import { useFullscreen } from "../../../Functions/Interaction/useFullscreen";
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
  const fullscreen = useFullscreen();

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
      <ExpandButton
        icon={<ChevronLeft />}
        label="前へ"
        isFixed
        disabled={currentIndex <= 0}
        onClick={onPrevious}
      />

      <span className={styles.counter}>
        {currentIndex + 1} / {pageCount}
      </span>

      <ExpandButton
        icon={<ChevronRight />}
        label="次へ"
        isFixed
        disabled={currentIndex >= pageCount - 1}
        onClick={onNext}
      />

      {cursorOptions.length > 0 && (
        <div className={styles.cursorMenuArea}>
          <ExpandButton
            icon={<MousePointer2 />}
            label="カーソル"
            aria-label={`カーソルを選ぶ(いま: ${cursorName ?? "なし"})`}
            aria-haspopup="listbox"
            aria-expanded={isCursorMenuOpen}
            isExpanded={isCursorMenuOpen}
            onClick={() => setIsCursorMenuOpen((current) => !current)}
          />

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
        <ExpandButton
          icon={isAltPalette ? <Sun /> : <Moon />}
          label="明るさ"
          aria-label="明るさ(色)を切り替える"
          onClick={onToggleAltPalette}
        />
      )}

      <ZipMenu variant="remote" onCreated={onOpenEditor} />

      <ExpandButton
        icon={<Pencil />}
        label="エディタ"
        aria-label="エディタを開く"
        onClick={onOpenEditor}
      />

      <ExpandButton
        icon={<Globe />}
        label="Web モード"
        onClick={onSwitchMode}
      />

      {fullscreen.isSupported && (
        <ExpandButton
          icon={fullscreen.isFullscreen ? <Minimize /> : <Maximize />}
          label={fullscreen.isFullscreen ? "全画面をやめる" : "全画面"}
          aria-label={
            fullscreen.isFullscreen
              ? "全画面をやめる(Esc でも戻れます)"
              : "全画面にする"
          }
          onClick={(event) => {
            fullscreen.toggle();
            // 全画面に切り替わったあと、押したボタンに、ブラウザの白い枠(フォーカスの枠)が残らないようにする
            event.currentTarget.blur();
          }}
        />
      )}

      <ExpandButton
        icon={<FileText />}
        label="PDF をダウンロード"
        aria-label="PDF をダウンロードする(印刷から保存)"
        onClick={onExportPdf}
      />

      <ExpandButton
        icon={<Presentation />}
        label={isExporting ? "PPTX 作成中" : "PPTX をダウンロード"}
        aria-label={isExporting ? "PPTX を作っています" : "PPTX をダウンロードする"}
        disabled={isExporting}
        onClick={onExportPptx}
      />
    </nav>
  );
};
