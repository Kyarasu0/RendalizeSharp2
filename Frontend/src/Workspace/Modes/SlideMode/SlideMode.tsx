import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useTheme } from "../../../Core/Contexts/ThemeContext";
import { BackgroundsRegistry } from "../../../Core/Registries/BackgroundsRegistry";
import { RemotesRegistry } from "../../../Core/Registries/RemotesRegistry";
import { TransitionsRegistry } from "../../../Core/Registries/TransitionsRegistry";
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
import { isClickableTarget, isTypingTarget } from "../../Functions/Interaction/isTypingTarget";
import { useViewportSize } from "../../Functions/Interaction/useViewportSize";
import { applySlideCommand, resolveSlideKey } from "../../Functions/Slide/moveSlide";
import { parseAspectRatio } from "../../Functions/Slide/parseAspectRatio";
import { isEnabled } from "../../Functions/Setting/isEnabled";
import { parseSpecOrName } from "../../Functions/Markdown/parseSpec";
import styles from "./SlideMode.module.css";

interface Props {
  parsed: ParsedMarkdown;
  onOpenEditor: () => void;
}

// 固定キャンバスの幅(この大きさで組んで、画面に合わせて拡大縮小する)
const SLIDE_DESIGN_WIDTH = 960;
const DEFAULT_PAGE_NUMBER_SIZE = "small";

// スライドモード(1ページずつ、固定キャンバスを画面に合わせて表示する)
export const SlideMode = ({ parsed, onOpenEditor }: Props) => {
  const { setting } = useTheme();
  const [pageIndex, setPageIndex] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const viewport = useViewportSize();
  const pageCount = parsed.pages.length;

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
  const slideSize = computeSlideSize(aspectRatio, SLIDE_DESIGN_WIDTH);
  const scale = Math.min(viewport.width / slideSize.width, viewport.height / slideSize.height);

  const backgroundSpec = parseSpecOrName(setting.theme.background);
  const BackgroundComponent = BackgroundsRegistry[backgroundSpec.name];
  const TransitionComponent = TransitionsRegistry[setting.theme.transition];
  const RemoteComponent = RemotesRegistry[setting.theme.remote];

  const documentTitle = parsed.pages[0].title;

  // PDF は、ブラウザの印刷で保存する(印刷用の並びは、PrintSlides が用意している)
  const handleExportPdf = () => exportPdf(toFileName(documentTitle, "pdf").replace(/\.pdf$/, ""));

  // PPTX は、画面の外に並べたスライドを、1枚ずつ画像にして貼り付ける
  const handleExportPptx = async () => {
    setIsExporting(true);

    try {
      const slides = [...document.querySelectorAll<HTMLElement>("[data-slide]")];
      await exportPptx(slides, computePptxSize(aspectRatio), toFileName(documentTitle, "pptx"));
    } catch (error) {
      console.error("PPTX を書き出せませんでした", error);
    } finally {
      setIsExporting(false);
    }
  };

  const canvasStyle: CSSProperties = {
    width: slideSize.width,
    height: slideSize.height,
    transform: `translate(-50%, -50%) scale(${scale})`,
  };

  const page = (
    <PageView
      page={parsed.pages[currentIndex]}
      id={`page-${currentIndex + 1}`}
      shouldReserveTitleSpace
    />
  );

  return (
    <>
      {/* 印刷するときの、1ページの大きさ(スライド1枚の大きさ) */}
      <style>{buildPageStyle(slideSize)}</style>

      <div className={styles.slideMode}>
        {BackgroundComponent && <BackgroundComponent props={backgroundSpec.props} />}

        <div className={styles.canvas} style={canvasStyle}>
          {TransitionComponent ? (
            <TransitionComponent trigger={currentIndex}>{page}</TransitionComponent>
          ) : (
            page
          )}

          {isEnabled(setting.slide.pageNumber) && (
            <div className={styles.pageNumber}>
              <PageNumber
                current={currentIndex + 1}
                total={pageCount}
                size={setting.slide.pageNumberSize ?? DEFAULT_PAGE_NUMBER_SIZE}
              />
            </div>
          )}
        </div>

        {RemoteComponent && (
          <RemoteComponent
            onPrevious={() => setPageIndex(applySlideCommand(currentIndex, { kind: "move", delta: -1 }, pageCount))}
            onNext={() => setPageIndex(applySlideCommand(currentIndex, { kind: "move", delta: 1 }, pageCount))}
            onOpenEditor={onOpenEditor}
            onExportPdf={handleExportPdf}
            onExportPptx={() => void handleExportPptx()}
            isExporting={isExporting}
            currentIndex={currentIndex}
            pageCount={pageCount}
          />
        )}
      </div>

      <PrintSlides parsed={parsed} size={slideSize} />
    </>
  );
};
