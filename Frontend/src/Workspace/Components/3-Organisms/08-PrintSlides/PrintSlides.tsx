import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { BackgroundsRegistry } from "../../../../Core/Registries/BackgroundsRegistry";
import type { ParsedMarkdown } from "../../../../Core/Types";
import type { SlideSize } from "../../../Functions/Export/exportLayout";
import { shouldShowPageNumber } from "../../../Functions/Slide/pageNumber";
import { FitBox } from "../../1-Atoms/10-FitBox/FitBox";
import { PageNumber } from "../../1-Atoms/03-PageNumber/PageNumber";
import { PageView } from "../05-PageView/PageView";
import { parseSpecOrName } from "../../../Functions/Markdown/parseSpec";
import styles from "./PrintSlides.module.css";

interface Props {
  parsed: ParsedMarkdown;
  size: SlideSize;
}

const DEFAULT_PAGE_NUMBER_SIZE = "small";

// 書き出し用に、全スライドを、1枚ずつ同じ大きさで並べておく。
// 画面では、画面の外に置いておく。印刷では、1スライド1ページになる。PPTX では、1枚ずつ画像にする。
export const PrintSlides = ({ parsed, size }: Props) => {
  const { setting } = useTheme();
  const backgroundSpec = parseSpecOrName(setting.theme.background);
  const BackgroundComponent = BackgroundsRegistry[backgroundSpec.name];
  const pageCount = parsed.pages.length;

  return (
    <div className={styles.printSlides} aria-hidden="true">
      {parsed.pages.map((page, index) => (
        <div key={index} className={styles.slide} style={{ width: size.width, height: size.height }} data-slide>
          <div className={styles.backgroundFrame}>{BackgroundComponent && <BackgroundComponent props={backgroundSpec.props} />}</div>

          <div className={styles.content}>
            <FitBox resetKey={`${index}:${size.height}`}>
              <PageView
                page={page}
                id={`print-page-${index + 1}`}
                shouldReserveFooterSpace={shouldShowPageNumber(setting.slide, index)}
              />
            </FitBox>
          </div>

          {shouldShowPageNumber(setting.slide, index) && (
            <div className={styles.pageNumber}>
              <PageNumber
                current={index + 1}
                total={pageCount}
                size={setting.slide.pageNumberSize ?? DEFAULT_PAGE_NUMBER_SIZE}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
