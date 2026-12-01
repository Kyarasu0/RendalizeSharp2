import { useEffect, useMemo, useState } from "react";
import { DEFAULT_SETTING_NAME, SettingsRegistry } from "./Core/Registries/SettingsRegistry";
import type { ParsedMarkdown } from "./Core/Types";
import { parseMarkdown } from "./Workspace/Functions/Markdown/parseMarkdown";
import { SlideMode } from "./Workspace/Modes/SlideMode/SlideMode";
import { WebMode } from "./Workspace/Modes/WebMode/WebMode";
import { ThemeProvider } from "./Workspace/Theme/ThemeProvider/ThemeProvider";

const DEFAULT_FILE = "Introduction.md";

// ?file= で指定できるのは、Samples/Markdowns/ の中の md だけにする
const SAFE_FILE_PATH = /^[\w-]+(\/[\w-]+)*\.md$/;

type LoadResult =
  | { file: string; status: "ready"; parsed: ParsedMarkdown }
  | { file: string; status: "error"; message: string };

export const App = () => {
  const searchParams = new URLSearchParams(window.location.search);
  const file = searchParams.get("file") ?? DEFAULT_FILE;
  // ?mode=slide でスライドモード。それ以外は Web モード
  const mode = searchParams.get("mode") === "slide" ? "slide" : "web";
  const [result, setResult] = useState<LoadResult | null>(null);

  useEffect(() => {
    if (!SAFE_FILE_PATH.test(file)) return;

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
  }, [file]);

  const setting = useMemo(() => {
    if (result?.status !== "ready") return SettingsRegistry[DEFAULT_SETTING_NAME];

    const requestedName = result.parsed.meta.setting ?? DEFAULT_SETTING_NAME;
    if (requestedName in SettingsRegistry) return SettingsRegistry[requestedName];

    console.warn(`Setting「${requestedName}」が見つかりません。${DEFAULT_SETTING_NAME} を使います`);
    return SettingsRegistry[DEFAULT_SETTING_NAME];
  }, [result]);

  if (!SAFE_FILE_PATH.test(file)) return <p>file の指定が正しくありません</p>;
  if (result?.file !== file) return <p>読み込み中...</p>;
  if (result.status === "error") return <p>{result.message}</p>;

  return (
    <ThemeProvider setting={setting}>
      {mode === "slide" ? (
        <SlideMode parsed={result.parsed} />
      ) : (
        <WebMode parsed={result.parsed} />
      )}
    </ThemeProvider>
  );
};
