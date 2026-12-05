import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useZip } from "./Core/Contexts/ZipContext";
import {
  DEFAULT_SETTING_NAME,
  SettingSourcesRegistry,
  SettingsRegistry,
} from "./Core/Registries/SettingsRegistry";
import { EffectsLayer } from "./Workspace/Components/3-Organisms/06-EffectsLayer/EffectsLayer";
import { ZipStatusBar } from "./Workspace/Components/3-Organisms/07-ZipStatusBar/ZipStatusBar";
import { buildEditedZip } from "./Workspace/Functions/Editor/buildEditedZip";
import { downloadFile } from "./Workspace/Functions/Editor/downloadFile";
import { DRAFT_TEMPLATE, loadDraftNames } from "./Workspace/Functions/Editor/drafts";
import { markdownEditKey, settingEditKey } from "./Workspace/Functions/Editor/editStorage";
import { baseNameOf } from "./Workspace/Functions/Editor/fileTree";
import { navigateToFile, useLocationSearch } from "./Workspace/Functions/Interaction/useLocationSearch";
import { useLiveText } from "./Workspace/Functions/Interaction/useLiveText";
import { parseMarkdown } from "./Workspace/Functions/Markdown/parseMarkdown";
import { parseSetting } from "./Workspace/Functions/Setting/parseSetting";
import { isImagePath, makePastedImagePath, pickImageFolder } from "./Workspace/Functions/Editor/imagePaths";
import { findZipMarkdownPath } from "./Workspace/Functions/Zip/assets";
import { SlideMode } from "./Workspace/Modes/SlideMode/SlideMode";
import { WebMode } from "./Workspace/Modes/WebMode/WebMode";
import { ZipProvider } from "./Workspace/Providers/ZipProvider/ZipProvider";
import { ThemeProvider } from "./Workspace/Theme/ThemeProvider/ThemeProvider";

// エディタは、開くまで読み込まない(最初の表示を軽くするため)
const LiveEditorModal = lazy(() =>
  import("./Workspace/Components/3-Organisms/03-LiveEditorModal/LiveEditorModal").then((module) => ({
    default: module.LiveEditorModal,
  })),
);

const DEFAULT_FILE = "Introduction.md";
const CODE_UPDATE_DELAY_MS = 500;

// ?file= で指定できるのは、Samples/Markdowns/ の中の md だけにする(zip の md は、zip の中から探す)
const SAFE_FILE_PATH = /^[\w-]+(\/[\w-]+)*\.md$/;

type LoadResult =
  | { file: string; status: "ready"; markdown: string }
  | { file: string; status: "error"; message: string };

// 書き間違いを調べる(エディタで編集した Setting を、反映する前に調べる)
const validateSetting = (text: string): void => {
  parseSetting(text);
};

// md を読み込んで、スライドモードか Web モードで表示する
const Viewer = () => {
  const zip = useZip();
  const bundle = zip.bundle;
  // アドレスの ?以降。作りかけを作ったり、戻る、進むで、変わったら、読み直す
  const searchParams = new URLSearchParams(useLocationSearch());
  const requestedFile = searchParams.get("file");
  // ?mode=slide でスライドモード。それ以外は Web モード
  const mode = searchParams.get("mode") === "slide" ? "slide" : "web";
  const file = requestedFile ?? DEFAULT_FILE;
  // 新規作成した作りかけ(?file=file1)かどうか。名前は、ブラウザに覚えている
  const draftName = requestedFile !== null && loadDraftNames().includes(requestedFile) ? requestedFile : null;

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isAltPalette, setIsAltPalette] = useState(false);
  const codeTimersRef = useRef(new Map<string, number>());

  // zip を使っているときは、?file= で指した md を、zip の中から先に探す(?file= がなければ、ホームの紹介ページを出す)
  const zipMarkdownPath = useMemo(
    () =>
      bundle && requestedFile !== null
        ? findZipMarkdownPath(bundle.markdowns, bundle.mainMarkdown, requestedFile)
        : null,
    [bundle, requestedFile],
  );
  const zipMarkdown = bundle && zipMarkdownPath !== null ? bundle.markdowns[zipMarkdownPath] : null;

  const [result, setResult] = useState<LoadResult | null>(null);

  useEffect(() => {
    if (zipMarkdown !== null || draftName !== null || !SAFE_FILE_PATH.test(file)) return;

    const controller = new AbortController();

    fetch(`${import.meta.env.BASE_URL}Samples/Markdowns/${file}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`${file} を読み込めませんでした(${response.status})`);
        return response.text();
      })
      .then((markdown) => setResult({ file, status: "ready", markdown }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          file,
          status: "error",
          message: error instanceof Error ? error.message : String(error),
        });
      });

    return () => controller.abort();
  }, [file, zipMarkdown, draftName]);

  // エディタで編集した md は、元のファイルとは別に保存して、反映する
  const originalMarkdown =
    zipMarkdown ??
    (draftName !== null
      ? DRAFT_TEMPLATE
      : result?.status === "ready" && result.file === file
        ? result.markdown
        : null);
  const markdownScope = bundle && zipMarkdownPath !== null ? `zip:${bundle.fileName}:${zipMarkdownPath}` : file;
  const markdownLive = useLiveText({
    storageKey: markdownEditKey(markdownScope),
    original: originalMarkdown,
  });

  const effectiveMarkdown = markdownLive.appliedText ?? originalMarkdown;
  const parsed = useMemo(
    () => (effectiveMarkdown === null ? null : parseMarkdown(effectiveMarkdown)),
    [effectiveMarkdown],
  );

  // zip の Setting は、組み込みの Setting と同じ名前なら、zip のものを使う
  const settings = useMemo(() => ({ ...SettingsRegistry, ...bundle?.settings }), [bundle]);
  const settingName = parsed?.meta.setting ?? DEFAULT_SETTING_NAME;
  const settingLive = useLiveText({
    storageKey: settingEditKey(settingName),
    original: bundle?.settingSources[settingName] ?? SettingSourcesRegistry[settingName] ?? null,
    validate: validateSetting,
  });

  const setting = useMemo(() => {
    if (settingLive.isEdited && settingLive.appliedText !== null) {
      try {
        return parseSetting(settingLive.appliedText);
      } catch {
        // 書き間違いのときは、編集前の Setting を使う
      }
    }

    if (settingName in settings) return settings[settingName];

    console.warn(`Setting「${settingName}」が見つかりません。${DEFAULT_SETTING_NAME} を使います`);
    return settings[DEFAULT_SETTING_NAME];
  }, [settingLive.isEdited, settingLive.appliedText, settingName, settings]);

  // zip のファイルの編集は、入力が止まってから、部品を作り直して、zip も保存し直す(ファイルごとに待つ)
  const { writeFile, deletePath, renamePath, createFolder } = zip;
  const handleWriteFile = useCallback(
    (path: string, text: string) => {
      const timers = codeTimersRef.current;
      const timer = timers.get(path);
      if (timer !== undefined) window.clearTimeout(timer);

      timers.set(
        path,
        window.setTimeout(() => {
          timers.delete(path);
          void writeFile(path, text);
        }, CODE_UPDATE_DELAY_MS),
      );
    },
    [writeFile],
  );

  // 表示している md が、消す(名前を変える)ファイルか、フォルダの中にあるか
  const isCurrentMarkdownIn = (path: string): boolean =>
    zipMarkdownPath !== null && (zipMarkdownPath === path || zipMarkdownPath.startsWith(`${path}/`));

  const handleDeletePath = async (path: string) => {
    const isCurrentGone = isCurrentMarkdownIn(path);
    await deletePath(path);
    if (isCurrentGone) navigateToFile(null);
  };

  const handleRenamePath = async (from: string, to: string): Promise<boolean> => {
    const currentPath = zipMarkdownPath;
    // 編集中の md は、名前を変える前に、zip に書いておく(自動保存は、名前ごとなので、引き継げない)
    if (currentPath !== null && isCurrentMarkdownIn(from) && markdownLive.isEdited) {
      await writeFile(currentPath, markdownLive.text);
    }

    const isDone = await renamePath(from, to);
    if (isDone && currentPath !== null && isCurrentMarkdownIn(from)) {
      navigateToFile(baseNameOf(to + currentPath.slice(from.length)));
    }

    return isDone;
  };

  // エディタの画像の一覧に出す、zip の中の画像
  const zipImages = useMemo(
    () =>
      Object.entries(bundle?.assetUrls ?? {})
        .filter(([path]) => isImagePath(path))
        .map(([path, url]) => ({ path, url })),
    [bundle],
  );

  // 貼り付けた画像などを、zip の画像と同じ場所に足す(zip がなければ、新しく作る)
  const { addAsset } = zip;
  const handleAddImage = useCallback(
    async (imageFile: File): Promise<string> => {
      const existingPaths = Object.keys(bundle?.assetUrls ?? {});
      const path = makePastedImagePath(pickImageFolder(existingPaths), imageFile.type, new Date(), existingPaths);

      await addAsset(path, new Uint8Array(await imageFile.arrayBuffer()));
      return path;
    },
    [addAsset, bundle],
  );

  // 編集した md と Setting を、zip にして、ダウンロードする
  const handleDownload = () => {
    // 作りかけ(file1)は、file1.md という名前で入れる
    const markdownPath = zipMarkdownPath ?? (file.endsWith(".md") ? file : `${file}.md`);
    const edits: Record<string, string> = { [markdownPath]: markdownLive.text };
    if (settingLive.isEdited) edits[`Settings/${settingName}.md`] = settingLive.text;

    downloadFile(buildEditedZip(bundle?.sourceFiles ?? {}, edits), "rendalize-edited.zip", "application/zip");
  };

  if (zip.status === "loading") return <p>読み込み中...</p>;

  if (parsed === null) {
    if (zipMarkdown === null && draftName === null && !SAFE_FILE_PATH.test(file)) {
      return <p>file の指定が正しくありません</p>;
    }
    if (result?.file === file && result.status === "error") return <p>{result.message}</p>;
    return <p>読み込み中...</p>;
  }

  const openEditor = () => setIsEditorOpen(true);

  return (
    <ThemeProvider setting={setting} isAltPalette={isAltPalette}>
      {mode === "slide" ? (
        <SlideMode
          parsed={parsed}
          onOpenEditor={openEditor}
          draftName={draftName}
          altPalette={
            setting.theme.altColorPalette
              ? { isActive: isAltPalette, toggle: () => setIsAltPalette((current) => !current) }
              : null
          }
        />
      ) : (
        <WebMode parsed={parsed} onOpenEditor={openEditor} draftName={draftName} />
      )}
      {mode !== "slide" && <ZipStatusBar />}
      <EffectsLayer keys={setting.keys} />

      {isEditorOpen && (
        <Suspense fallback={null}>
          <LiveEditorModal
            // zip が変わったら、ファイル構造一覧から始め直す
            key={bundle?.fileName ?? ""}
            markdownLabel={zipMarkdownPath ?? file}
            markdown={markdownLive}
            settingName={settingName}
            settingLabel={`Setting: ${settingName}`}
            setting={settingLive}
            zipFiles={bundle?.sourceFiles ?? null}
            currentMarkdownPath={zipMarkdownPath}
            onOpenMarkdown={(path) => navigateToFile(baseNameOf(path))}
            onWriteFile={handleWriteFile}
            onCreateFile={writeFile}
            onDeletePath={handleDeletePath}
            onRenamePath={handleRenamePath}
            onCreateFolder={createFolder}
            zipImages={zipImages}
            onAddImage={handleAddImage}
            onDownload={handleDownload}
            onClose={() => setIsEditorOpen(false)}
          />
        </Suspense>
      )}
    </ThemeProvider>
  );
};

export const App = () => (
  <ZipProvider>
    <Viewer />
  </ZipProvider>
);
