import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useTheme } from "../../../Core/Contexts/ThemeContext";
import { HOVER_ONLY_CURSORS } from "../../../Core/Registries/CursorsRegistry";
import { useThemeParts } from "../../../Core/Contexts/useThemeParts";
import type { ParsedMarkdown } from "../../../Core/Types";
import { PageNumber } from "../../Components/1-Atoms/03-PageNumber/PageNumber";
import { PageView } from "../../Components/3-Organisms/05-PageView/PageView";
import { PrintSlides } from "../../Components/3-Organisms/08-PrintSlides/PrintSlides";
import {
  buildPageStyle,
  computePptxSize,
  computeSlideSize,
  toFileName,
} from "../../Functions/Export/exportLayout";
import { exportPdf } from "../../Functions/Export/exportPdf";
import { exportPptx } from "../../Functions/Export/exportPptx";
import {
  isClickableTarget,
  isTypingTarget,
} from "../../Functions/Interaction/isTypingTarget";
import { useViewportSize } from "../../Functions/Interaction/useViewportSize";
import {
  applySlideCommand,
  resolveSlideKey,
} from "../../Functions/Slide/moveSlide";
import { SLIDE_DESIGN_WIDTH } from "../../Functions/Slide/slideSize";
import { isPortraitNarrow } from "../../Functions/Slide/isPortraitNarrow";
import { selectCursorOptions } from "../../Functions/Slide/cursors";
import {
  isScreenAspect,
  parseAspectRatio,
} from "../../Functions/Slide/parseAspectRatio";
import { shouldShowPageNumber } from "../../Functions/Slide/pageNumber";
import { parseSpecOrName } from "../../Functions/Markdown/parseSpec";
import { RotateHint } from "../../Components/1-Atoms/11-RotateHint/RotateHint";
import { ZipStatusBar } from "../../Components/3-Organisms/07-ZipStatusBar/ZipStatusBar";
import { navigateToMode } from "../../Functions/Interaction/useLocationSearch";
import styles from "./SlideMode.module.css";

interface Props {
  parsed: ParsedMarkdown;
  onOpenEditor: () => void;
  // いま開いている、作りかけの名前(なければ null)
  draftName: string | null;
  // 明暗の切り替え(切り替え先のパレットが Setting にないときは null)
  altPalette: { isActive: boolean; toggle: () => void } | null;
}

const DEFAULT_PAGE_NUMBER_SIZE = "small";

// スライドモード(1ページずつ、固定キャンバスを画面に合わせて表示する)
export const SlideMode = ({
  parsed,
  onOpenEditor,
  draftName,
  altPalette,
}: Props) => {
  const { setting } = useTheme();
  const themeParts = useThemeParts();
  const [pageIndex, setPageIndex] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [cursorIndex, setCursorIndex] = useState(0);
  const viewport = useViewportSize();
  const pageCount = parsed.pages.length;

  // 使えるカーソル(タッチの画面では、カーソルを乗せて使うものを除く)
  const cursorOptions = useMemo(
    () =>
      selectCursorOptions(
        setting.theme.cursor,
        Object.keys(themeParts.cursors),
        HOVER_ONLY_CURSORS,
        window.matchMedia("(hover: hover)").matches,
      ),
    [setting.theme.cursor, themeParts.cursors],
  );

  // 矢印キーなどで、ページを動かす
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (event.key === " " && isClickableTarget(event.target)) return;

      const command = resolveSlideKey(event.key);
      if (!command) return;

      event.preventDefault();
      setPageIndex((current) => applySlideCommand(current, command, pageCount));
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pageCount]);

  if (pageCount === 0) return null;

  const currentIndex = Math.min(pageIndex, pageCount - 1);
  const aspectRatio = parseAspectRatio(setting.slide.aspectRatio);
  // 書き出し(PDF、PPTX)の大きさ。画面いっぱいのときは、16:9
  const exportSize = computeSlideSize(aspectRatio, SLIDE_DESIGN_WIDTH);
  // 画面に出すスライドの大きさ。画面いっぱいのときは、画面の形にそのまま合わせる(黒い帯が出ない)
  const slideSize =
    isScreenAspect(setting.slide.aspectRatio) && viewport.width > 0
      ? {
          width: SLIDE_DESIGN_WIDTH,
          height: (SLIDE_DESIGN_WIDTH * viewport.height) / viewport.width,
        }
      : exportSize;
  const scale = Math.min(
    viewport.width / slideSize.width,
    viewport.height / slideSize.height,
  );

  const backgroundSpec = parseSpecOrName(setting.theme.background);
  const BackgroundComponent = themeParts.backgrounds[backgroundSpec.name];
  const TransitionComponent = themeParts.transitions[setting.theme.transition];
  const RemoteComponent = themeParts.remotes[setting.theme.remote];

  const activeCursorName =
    cursorIndex >= 0 ? (cursorOptions[cursorIndex] ?? null) : null;
  const CursorComponent = activeCursorName
    ? themeParts.cursors[activeCursorName]
    : null;

  const documentTitle = parsed.pages[0].title;

  // PDF は、ブラウザの印刷で保存する(印刷用の並びは、PrintSlides が用意している)
  const handleExportPdf = () =>
    exportPdf(toFileName(documentTitle, "pdf").replace(/\.pdf$/, ""));

  // PPTX は、画面の外に並べたスライドを、1枚ずつ画像にして貼り付ける
  const handleExportPptx = async () => {
    setIsExporting(true);

    try {
      const slides = [
        ...document.querySelectorAll<HTMLElement>("[data-slide]"),
      ];
      await exportPptx(
        slides,
        computePptxSize(aspectRatio),
        toFileName(documentTitle, "pptx"),
      );
    } catch (error) {
      console.error("PPTX を書き出せませんでした", error);
    } finally {
      setIsExporting(false);
    }
  };

  // スライドの枠(縦横比のとおりの大きさ。画面の中央に置く。枠の外は、黒く塗る)
  const frameWidth = slideSize.width * scale;
  const frameHeight = slideSize.height * scale;
  const frameStyle: CSSProperties = {
    width: frameWidth,
    height: frameHeight,
    left: (viewport.width - frameWidth) / 2,
    top: (viewport.height - frameHeight) / 2,
  };

  const canvasStyle: CSSProperties = {
    width: slideSize.width,
    height: slideSize.height,
    transform: `scale(${scale})`,
  };

  const page = (
    <PageView
      page={parsed.pages[currentIndex]}
      id={`page-${currentIndex + 1}`}
      shouldReserveFooterSpace={shouldShowPageNumber(
        setting.slide,
        currentIndex,
      )}
    />
  );

  return (
    <>
      {/* 印刷するときの、1ページの大きさ(スライド1枚の大きさ) */}
      <style>{buildPageStyle(exportSize)}</style>

      <div className={styles.slideMode}>
        {/* 枠の中に、背景、スライド、ページ番号、リモコン、zip のボタンを入れる(枠の外は、黒) */}
        <div className={styles.frame} style={frameStyle}>
          {BackgroundComponent && (
            <BackgroundComponent props={backgroundSpec.props} />
          )}

          <div className={styles.canvas} style={canvasStyle}>
            {TransitionComponent ? (
              <TransitionComponent trigger={currentIndex}>
                {page}
              </TransitionComponent>
            ) : (
              page
            )}

            {shouldShowPageNumber(setting.slide, currentIndex) && (
              <div className={styles.pageNumber}>
                <PageNumber
                  current={currentIndex + 1}
                  total={pageCount}
                  size={
                    setting.slide.pageNumberSize ?? DEFAULT_PAGE_NUMBER_SIZE
                  }
                />
              </div>
            )}
          </div>

          {RemoteComponent && (
            <RemoteComponent
              onPrevious={() =>
                setPageIndex(
                  applySlideCommand(
                    currentIndex,
                    { kind: "move", delta: -1 },
                    pageCount,
                  ),
                )
              }
              onNext={() =>
                setPageIndex(
                  applySlideCommand(
                    currentIndex,
                    { kind: "move", delta: 1 },
                    pageCount,
                  ),
                )
              }
              onOpenEditor={onOpenEditor}
              onSwitchMode={() => navigateToMode("web")}
              onExportPdf={handleExportPdf}
              onExportPptx={() => void handleExportPptx()}
              isExporting={isExporting}
              cursorOptions={cursorOptions}
              cursorName={activeCursorName}
              onSelectCursor={(name) =>
                setCursorIndex(name === null ? -1 : cursorOptions.indexOf(name))
              }
              onToggleAltPalette={altPalette?.toggle ?? null}
              isAltPalette={altPalette?.isActive ?? false}
              currentIndex={currentIndex}
              pageCount={pageCount}
            />
          )}

          <ZipStatusBar onOpenEditor={onOpenEditor} draftName={draftName} />
        </div>

        {CursorComponent && <CursorComponent />}

        {isPortraitNarrow(viewport.width, viewport.height) && <RotateHint />}
      </div>

      <PrintSlides parsed={parsed} size={exportSize} />
    </>
  );
};
