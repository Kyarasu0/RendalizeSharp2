import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useTheme } from "../../../Core/Contexts/ThemeContext";
import { BackgroundsRegistry } from "../../../Core/Registries/BackgroundsRegistry";
import { RemotesRegistry } from "../../../Core/Registries/RemotesRegistry";
import { TransitionsRegistry } from "../../../Core/Registries/TransitionsRegistry";
import type { ParsedMarkdown } from "../../../Core/Types";
import { PageNumber } from "../../Components/1-Atoms/03-PageNumber/PageNumber";
import { PageView } from "../../Components/3-Organisms/05-PageView/PageView";
import { useViewportSize } from "../../Functions/Interaction/useViewportSize";
import { applySlideCommand, resolveSlideKey } from "../../Functions/Slide/moveSlide";
import { parseAspectRatio } from "../../Functions/Slide/parseAspectRatio";
import { isEnabled } from "../../Functions/Setting/isEnabled";
import styles from "./SlideMode.module.css";

interface Props {
  parsed: ParsedMarkdown;
  onOpenEditor: () => void;
}

// 固定キャンバスの幅(この大きさで組んで、画面に合わせて拡大縮小する)
const SLIDE_DESIGN_WIDTH = 960;
const DEFAULT_PAGE_NUMBER_SIZE = "small";

// 文字を入力しているときは、キー操作でページを動かさない
const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

// ボタンやリンクの上でのスペースは、クリックとして扱う
const isClickableTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement && ["BUTTON", "A"].includes(target.tagName);

// スライドモード(1ページずつ、固定キャンバスを画面に合わせて表示する)
export const SlideMode = ({ parsed, onOpenEditor }: Props) => {
  const { setting } = useTheme();
  const [pageIndex, setPageIndex] = useState(0);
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
  const designHeight = (SLIDE_DESIGN_WIDTH * aspectRatio.height) / aspectRatio.width;
  const scale = Math.min(viewport.width / SLIDE_DESIGN_WIDTH, viewport.height / designHeight);

  const BackgroundComponent = BackgroundsRegistry[setting.theme.background];
  const TransitionComponent = TransitionsRegistry[setting.theme.transition];
  const RemoteComponent = RemotesRegistry[setting.theme.remote];

  const canvasStyle: CSSProperties = {
    width: SLIDE_DESIGN_WIDTH,
    height: designHeight,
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
    <div className={styles.slideMode}>
      {BackgroundComponent && <BackgroundComponent />}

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
          currentIndex={currentIndex}
          pageCount={pageCount}
        />
      )}
    </div>
  );
};
