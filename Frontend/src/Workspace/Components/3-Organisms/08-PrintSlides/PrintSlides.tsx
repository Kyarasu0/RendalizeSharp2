import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { useThemeParts } from "../../../../Core/Contexts/useThemeParts";
import type { ParsedMarkdown } from "../../../../Core/Types";
import type { SlideSize } from "../../../Functions/Export/exportLayout";
import { parseSpecOrName } from "../../../Functions/Markdown/parseSpec";
import { SlideFace } from "../12-SlideFace/SlideFace";
import styles from "./PrintSlides.module.css";

interface Props {
  parsed: ParsedMarkdown;
  size: SlideSize;
}

// 書き出し用に、全スライドを、1枚ずつ同じ大きさで並べておく。
// 画面では、画面の外に置いておく。印刷では、1スライド1ページになる。PPTX では、1枚ずつ画像にする。
export const PrintSlides = ({ parsed, size }: Props) => {
  const { setting } = useTheme();
  const themeParts = useThemeParts();
  const backgroundSpec = parseSpecOrName(setting.theme.background);
  const BackgroundComponent = themeParts.backgrounds[backgroundSpec.name];
  const pageCount = parsed.pages.length;

  return (
    <div className={styles.printSlides} aria-hidden="true">
      {parsed.pages.map((page, index) => (
        <div key={index} className={styles.slide} style={{ width: size.width, height: size.height }} data-slide>
          <div className={styles.backgroundFrame}>{BackgroundComponent && <BackgroundComponent props={backgroundSpec.props} />}</div>

          <SlideFace page={page} index={index} pageCount={pageCount} id={`print-page-${index + 1}`} />
        </div>
      ))}
    </div>
  );
};
