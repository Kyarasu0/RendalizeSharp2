import { useTheme } from "../../../Core/Contexts/ThemeContext";
import { BackgroundsRegistry } from "../../../Core/Registries/BackgroundsRegistry";
import { HeadersRegistry } from "../../../Core/Registries/HeadersRegistry";
import type { ParsedMarkdown } from "../../../Core/Types";
import { EditorButton } from "../../Components/1-Atoms/09-EditorButton/EditorButton";
import { PageView } from "../../Components/3-Organisms/05-PageView/PageView";
import { parseSpecOrName } from "../../Functions/Markdown/parseSpec";
import styles from "./WebMode.module.css";

interface Props {
  parsed: ParsedMarkdown;
  onOpenEditor: () => void;
}

const DEFAULT_SERVICE_NAME = "Rendalize";

// Web モード(ヘッダーの下に、全ページを縦に並べる)
export const WebMode = ({ parsed, onOpenEditor }: Props) => {
  const { setting } = useTheme();
  const backgroundSpec = parseSpecOrName(setting.theme.background);
  const BackgroundComponent = BackgroundsRegistry[backgroundSpec.name];
  const HeaderComponent = HeadersRegistry[setting.theme.header];

  const serviceName = parsed.meta.serviceName ?? setting.page.serviceName ?? DEFAULT_SERVICE_NAME;

  // タイトルのあるページを、ヘッダーのメニューにする
  const sections = parsed.pages.flatMap((page, index) =>
    page.title === null ? [] : [{ id: `page-${index + 1}`, title: page.title }],
  );

  return (
    <div id="top" className={styles.webMode}>
      {BackgroundComponent && <BackgroundComponent props={backgroundSpec.props} />}
      {HeaderComponent && <HeaderComponent serviceName={serviceName} sections={sections} />}

      <main className={styles.pages}>
        {parsed.pages.map((page, index) => (
          <PageView key={index} id={`page-${index + 1}`} page={page} />
        ))}
      </main>

      <EditorButton onClick={onOpenEditor} />
    </div>
  );
};
