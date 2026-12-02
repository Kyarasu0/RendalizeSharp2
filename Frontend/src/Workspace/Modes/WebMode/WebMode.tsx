import { useTheme } from "../../../Core/Contexts/ThemeContext";
import { useThemeParts } from "../../../Core/Contexts/useThemeParts";
import type { ParsedMarkdown } from "../../../Core/Types";
import { SlideFace } from "../../Components/3-Organisms/12-SlideFace/SlideFace";
import { ScaledSlide } from "../../Components/3-Organisms/13-ScaledSlide/ScaledSlide";
import { parseSpecOrName } from "../../Functions/Markdown/parseSpec";
import { resolveSlideSize } from "../../Functions/Slide/slideSize";
import { navigateToMode } from "../../Functions/Interaction/useLocationSearch";
import styles from "./WebMode.module.css";

interface Props {
  parsed: ParsedMarkdown;
  onOpenEditor: () => void;
  // いま開いている、作りかけの名前(なければ null)
  draftName: string | null;
}

const DEFAULT_SERVICE_NAME = "Rendalize";

// Web モード(ヘッダーの下に、スライドモードのスライドを、縦に並べる。見た目は、スライドと同じ。ページ番号は出さない)
export const WebMode = ({ parsed, onOpenEditor, draftName }: Props) => {
  const { setting } = useTheme();
  const themeParts = useThemeParts();
  const backgroundSpec = parseSpecOrName(setting.theme.background);
  const BackgroundComponent = themeParts.backgrounds[backgroundSpec.name];
  const HeaderComponent = themeParts.headers[setting.theme.header];
  const slideSize = resolveSlideSize(setting.slide);

  const serviceName =
    parsed.meta.serviceName ?? setting.page.serviceName ?? DEFAULT_SERVICE_NAME;
  const pageCount = parsed.pages.length;

  // タイトルのあるページを、ヘッダーのメニューにする。
  // タイトルが1つもないときは、「ページ 1」のように番号で並べる(ページが1つだけなら、メニューは出さない)
  const titledSections = parsed.pages.flatMap((page, index) =>
    page.title === null ? [] : [{ id: `page-${index + 1}`, title: page.title }],
  );
  const sections =
    titledSections.length > 0 || parsed.pages.length <= 1
      ? titledSections
      : parsed.pages.map((_, index) => ({
          id: `page-${index + 1}`,
          title: `ページ ${index + 1}`,
        }));

  return (
    <div id="top" className={styles.webMode}>
      {BackgroundComponent && (
        <BackgroundComponent props={backgroundSpec.props} />
      )}
      {HeaderComponent && (
        <HeaderComponent
          serviceName={serviceName}
          sections={sections}
          onOpenEditor={onOpenEditor}
          draftName={draftName}
          onSwitchMode={() => navigateToMode("slide")}
        />
      )}

      <main className={styles.pages}>
        {parsed.pages.map((page, index) => (
          <ScaledSlide key={index} id={`page-${index + 1}`} size={slideSize}>
            <SlideFace
              page={page}
              index={index}
              pageCount={pageCount}
              id={`web-page-${index + 1}`}
              shouldHidePageNumber
            />
          </ScaledSlide>
        ))}
      </main>
    </div>
  );
};
