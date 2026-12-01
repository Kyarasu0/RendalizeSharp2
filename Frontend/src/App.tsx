import { useEffect, useMemo, useState } from "react";
import { useZip } from "./Core/Contexts/ZipContext";
import { DEFAULT_SETTING_NAME, SettingsRegistry } from "./Core/Registries/SettingsRegistry";
import type { ParsedMarkdown } from "./Core/Types";
import { ZipStatusBar } from "./Workspace/Components/3-Organisms/07-ZipStatusBar/ZipStatusBar";
import { parseMarkdown } from "./Workspace/Functions/Markdown/parseMarkdown";
import { findZipMarkdown } from "./Workspace/Functions/Zip/assets";
import { SlideMode } from "./Workspace/Modes/SlideMode/SlideMode";
import { WebMode } from "./Workspace/Modes/WebMode/WebMode";
import { ZipProvider } from "./Workspace/Providers/ZipProvider/ZipProvider";
import { ThemeProvider } from "./Workspace/Theme/ThemeProvider/ThemeProvider";

const DEFAULT_FILE = "Introduction.md";

// ?file= で指定できるのは、Samples/Markdowns/ の中の md だけにする(zip の md は、zip の中から探す)
const SAFE_FILE_PATH = /^[\w-]+(\/[\w-]+)*\.md$/;

type LoadResult =
  | { file: string; status: "ready"; parsed: ParsedMarkdown }
  | { file: string; status: "error"; message: string };

// md を読み込んで、スライドモードか Web モードで表示する
const Viewer = () => {
  const zip = useZip();
  const bundle = zip.bundle;
  const searchParams = new URLSearchParams(window.location.search);
  const requestedFile = searchParams.get("file");
  // ?mode=slide でスライドモード。それ以外は Web モード
  const mode = searchParams.get("mode") === "slide" ? "slide" : "web";
  const file = requestedFile ?? DEFAULT_FILE;

  // zip を使っているときは、zip の md を先に探す(?file= がなければ、zip の最初の md)
  const zipMarkdown = useMemo(
    () => (bundle ? findZipMarkdown(bundle.markdowns, bundle.mainMarkdown, requestedFile) : null),
    [bundle, requestedFile],
  );

  const [result, setResult] = useState<LoadResult | null>(null);

  useEffect(() => {
    if (zipMarkdown !== null || !SAFE_FILE_PATH.test(file)) return;

    const controller = new AbortController();

    fetch(`${import.meta.env.BASE_URL}Samples/Markdowns/${file}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`${file} を読み込めませんでした(${response.status})`);
        return response.text();
      })
      .then((markdown) => setResult({ file, status: "ready", parsed: parseMarkdown(markdown) }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          file,
          status: "error",
          message: error instanceof Error ? error.message : String(error),
        });
      });

    return () => controller.abort();
  }, [file, zipMarkdown]);

  const parsed = useMemo<ParsedMarkdown | null>(() => {
    if (zipMarkdown !== null) return parseMarkdown(zipMarkdown);
    return result?.status === "ready" && result.file === file ? result.parsed : null;
  }, [zipMarkdown, result, file]);

  // zip の Setting は、組み込みの Setting と同じ名前なら、zip のものを使う
  const settings = useMemo(() => ({ ...SettingsRegistry, ...bundle?.settings }), [bundle]);

  const setting = useMemo(() => {
    const requestedName = parsed?.meta.setting ?? DEFAULT_SETTING_NAME;
    if (requestedName in settings) return settings[requestedName];

    console.warn(`Setting「${requestedName}」が見つかりません。${DEFAULT_SETTING_NAME} を使います`);
    return settings[DEFAULT_SETTING_NAME];
  }, [parsed, settings]);

  if (zip.status === "loading") return <p>読み込み中...</p>;

  if (parsed === null) {
    if (zipMarkdown === null && !SAFE_FILE_PATH.test(file)) return <p>file の指定が正しくありません</p>;
    if (result?.file === file && result.status === "error") return <p>{result.message}</p>;
    return <p>読み込み中...</p>;
  }

  return (
    <ThemeProvider setting={setting}>
      {mode === "slide" ? <SlideMode parsed={parsed} /> : <WebMode parsed={parsed} />}
      <ZipStatusBar />
    </ThemeProvider>
  );
};

export const App = () => (
  <ZipProvider>
    <Viewer />
  </ZipProvider>
);
