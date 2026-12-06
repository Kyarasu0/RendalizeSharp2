import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { ArrowLeft, Check, Download, Eye, ImagePlus, RotateCcw, X } from "lucide-react";
import { strFromU8 } from "fflate";
import type { LiveText } from "../../../Functions/Interaction/useLiveText";
import { syntaxFromSetting } from "../../../Functions/Editor/syntaxFromSetting";
import { formatImageReference } from "../../../Functions/Editor/imagePaths";
import { builtInSourcePaths, loadBuiltInSource } from "../../../Functions/Editor/builtInSources";
import {
  baseNameOf,
  buildFileTree,
  isValidName,
  joinPath,
  parentPathOf,
  fixedFolderHints,
} from "../../../Functions/Editor/fileTree";
import { isDisplayMarkdown, settingNameOfPath } from "../../../Functions/Zip/classifyZip";
import type { ZipFiles } from "../../../Functions/Zip/readZip";
import { useBuiltInImages } from "../../../Functions/Interaction/useBuiltInImages";
import { ConfirmModal } from "../../1-Atoms/15-ConfirmModal/ConfirmModal";
import { CodeEditor } from "../../2-Molecules/05-CodeEditor/CodeEditor";
import type { CodeEditorHandle } from "../../2-Molecules/05-CodeEditor/CodeEditor";
import { FileTree } from "../../2-Molecules/15-FileTree/FileTree";
import { ImagePicker } from "../../2-Molecules/06-ImagePicker/ImagePicker";
import type { PickerImage } from "../../2-Molecules/06-ImagePicker/ImagePicker";
import styles from "./LiveEditorModal.module.css";

// 新しく作った md の、最初の中身
const NEW_MARKDOWN = "# 新しい md\n## ここに書きます\n";

interface Props {
  // いま表示している md の名前(zip の中の path、またはファイル名)
  markdownLabel: string;
  markdown: LiveText;
  // いま使っている Setting の名前
  settingName: string;
  settingLabel: string;
  setting: LiveText;
  // zip のファイル(path → 中身。「Name/」は空のフォルダ)。zip がないときは null(見るだけの tree を出す)
  zipFiles: ZipFiles | null;
  // いま表示している md の、zip の中の path(zip の md でなければ null)
  currentMarkdownPath: string | null;
  // 表示する md を、その path のものに切り替える(アドレスを変える)
  onOpenMarkdown: (path: string) => void;
  // ファイルの中身を、zip に書く(なければ作る)
  onWriteFile: (path: string, text: string) => void;
  // 新しいファイルを、すぐに zip に作る
  onCreateFile: (path: string, text: string) => Promise<void>;
  onDeletePath: (path: string) => Promise<void>;
  // path を変える。同じ名前があれば false
  onRenamePath: (from: string, to: string) => Promise<boolean>;
  onCreateFolder: (path: string) => Promise<boolean>;
  // zip の中の画像
  zipImages: PickerImage[];
  // 画像のファイルを、zip に足して、zip の中の path を返す
  onAddImage: (file: File) => Promise<string>;
  onDownload: () => void;
  onClose: () => void;
}

type TabId = "markdown" | "setting";

// md、Setting、zip の部品(TSX)を編集するモーダル。
// zip があるときは、「ファイル構造一覧モード」(tree)で始まり、ペンで「編集モード」に入る。
// zip がないときも、いま表示している md と Setting の、見るだけの tree から、編集モードに入る。目のアイコンを押している間は、透明になる
export const LiveEditorModal = ({
  markdownLabel,
  markdown,
  settingName,
  settingLabel,
  setting,
  zipFiles,
  currentMarkdownPath,
  onOpenMarkdown,
  onWriteFile,
  onCreateFile,
  onDeletePath,
  onRenamePath,
  onCreateFolder,
  zipImages,
  onAddImage,
  onDownload,
  onClose,
}: Props) => {
  const [tabId, setTabId] = useState<TabId>("markdown");
  // zip があるときの、編集しているファイル(null なら、ファイル構造一覧モード)
  const [editPath, setEditPath] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState<{ path: string; value: string } | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<{ path: string; kind: "folder" | "file" } | null>(null);
  const [isPeeking, setIsPeeking] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const editorRef = useRef<CodeEditorHandle>(null);
  const builtInPaths = useBuiltInImages();

  // zip がないときの、ファイル構造一覧モードか、編集モードか
  const [isNoZipListMode, setIsNoZipListMode] = useState(true);
  // zip がないときに、見るだけで開いている、本体の部品、パレット、Setting(null なら、md か Setting を編集している)
  const [viewPath, setViewPath] = useState<string | null>(null);
  const [viewState, setViewState] = useState<{ path: string; text: string | null } | null>(null);

  const hasZip = zipFiles !== null;
  const isListMode = hasZip ? editPath === null : isNoZipListMode;

  // zip がないときは、いま表示している md と Setting のほかに、本体の部品、パレット、Setting も、見るだけの tree に出す
  const noZipPaths = useMemo(
    () => [
      `Markdowns/${/\.md$/i.test(markdownLabel) ? markdownLabel : `${markdownLabel}.md`}`,
      `Settings/${settingName}.md`,
    ],
    [markdownLabel, settingName],
  );
  const tree = useMemo(
    () =>
      hasZip
        ? buildFileTree(Object.keys(zipFiles), fixedFolderHints())
        : buildFileTree([...new Set([...noZipPaths, ...builtInSourcePaths()])]),
    [hasZip, zipFiles, noZipPaths],
  );

  const builtInImages: PickerImage[] = builtInPaths.map((path) => ({
    path,
    url: `${import.meta.env.BASE_URL}${path}`,
  }));

  // 編集するものの種類(Setting か、md か、TSX か)
  const activeTab: TabId | null = !hasZip
    ? viewPath === null
      ? tabId
      : null
    : editPath === null
      ? null
      : settingNameOfPath(editPath) === settingName
        ? "setting"
        : isDisplayMarkdown(editPath) && editPath === currentMarkdownPath
          ? "markdown"
          : null;

  const editorKind =
    activeTab === "markdown"
      ? "markdown"
      : activeTab === "setting" || (editPath !== null && settingNameOfPath(editPath) !== null)
        ? "setting"
        : editPath !== null && editPath.toLowerCase().endsWith(".md")
          ? "markdown"
          : "tsx";

  const insertImage = (path: string) => {
    editorRef.current?.insertText(formatImageReference(path, editorKind));
    setIsPickerOpen(false);
  };

  const addImageFromFile = (file: File) => {
    void onAddImage(file).then(insertImage);
  };

  // 貼り付けた画像は、zip に足して、その path をカーソルに入れる
  const pasteImage = async (file: File): Promise<string | null> => {
    try {
      return formatImageReference(await onAddImage(file), editorKind);
    } catch (error) {
      console.error("画像を追加できませんでした", error);
      return null;
    }
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: "markdown", label: markdownLabel },
    { id: "setting", label: settingLabel },
  ];

  // マウスは、乗せている間だけ透明にする(タッチは、押している間だけ)
  const startPeeking = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && event.type === "pointerdown") return;
    setIsPeeking(true);
  };
  const stopPeeking = () => setIsPeeking(false);

  const openFile = (path: string) => {
    if (!hasZip) {
      // zip がないときは、いま表示している md と Setting は編集モードで、ほかは、見るだけで開く
      if (path === noZipPaths[0]) {
        setViewPath(null);
        setTabId("markdown");
      } else if (path === noZipPaths[1]) {
        setViewPath(null);
        setTabId("setting");
      } else {
        setViewPath(path);
      }
      setIsNoZipListMode(false);
      setIsPickerOpen(false);
      return;
    }

    setEditPath(path);
    setNameDraft(null);
    setNameError(null);
    setIsPickerOpen(false);
    // 表示する md 以外の md は、まず表示を切り替える(自動保存や、元に戻すは、表示している md に付いている)
    if (isDisplayMarkdown(path) && path !== currentMarkdownPath) onOpenMarkdown(path);
  };

  const submitName = async () => {
    if (editPath === null || nameDraft === null) return;

    const name = nameDraft.value;
    if (!isValidName(name)) {
      setNameError("名前に使えない文字があります");
      return;
    }

    const to = joinPath(parentPathOf(editPath), name);
    if (to === editPath) return;

    if (await onRenamePath(editPath, to)) {
      // 名前を変えると、表示が切り替わるので、一覧に戻る
      setEditPath(null);
      setNameDraft(null);
    } else {
      setNameError("同じ名前があります");
    }
  };

  // 見るだけのファイルを、開くときに読み込む
  useEffect(() => {
    if (viewPath === null) return;

    let isCancelled = false;
    void loadBuiltInSource(viewPath).then((text) => {
      if (!isCancelled) setViewState({ path: viewPath, text });
    });

    return () => {
      isCancelled = true;
    };
  }, [viewPath]);

  const renderEditor = () => {
    if (!hasZip && viewPath !== null) {
      if (viewState?.path !== viewPath || viewState.text === null) return null;

      return (
        <CodeEditor
          key={`view:${viewPath}`}
          label={viewPath}
          language={/\.tsx?$/.test(viewPath) ? "tsx" : "setting"}
          initialValue={viewState.text}
          onChange={() => undefined}
          isReadOnly
        />
      );
    }

    if (activeTab === "markdown") {
      return (
        <CodeEditor
          ref={editorRef}
          key={`markdown:${markdownLabel}`}
          label="md"
          language="markdown"
          initialValue={markdown.text}
          syntax={syntaxFromSetting(setting.text)}
          onChange={markdown.setText}
          onPasteImage={pasteImage}
        />
      );
    }

    if (activeTab === "setting") {
      return (
        <CodeEditor
          ref={editorRef}
          key={`setting:${settingLabel}`}
          label="Setting"
          language="setting"
          initialValue={setting.text}
          onChange={setting.setText}
          onPasteImage={pasteImage}
        />
      );
    }

    // 表示する md への切り替えを待っている間は、何も出さない
    if (editPath === null || isDisplayMarkdown(editPath) || zipFiles === null) return null;

    const file = zipFiles[editPath];
    if (!file) return null;

    return (
      <CodeEditor
        ref={editorRef}
        key={`file:${editPath}`}
        label={editPath}
        language={editorKind}
        initialValue={strFromU8(file)}
        syntax={editorKind === "markdown" ? syntaxFromSetting(setting.text) : null}
        onChange={(text) => onWriteFile(editPath, text)}
        onPasteImage={pasteImage}
      />
    );
  };

  const currentLive = activeTab === "markdown" ? markdown : activeTab === "setting" ? setting : null;

  const handleCreateFolder = async (parent: string, name: string): Promise<boolean> =>
    onCreateFolder(joinPath(parent, name));

  const handleCreateFile = async (parent: string, name: string): Promise<boolean> => {
    // 拡張子がなければ、md にする
    const fileName = /\.[A-Za-z0-9]+$/.test(name) ? name : `${name}.md`;
    const path = joinPath(parent, fileName);
    if (zipFiles === null || Object.keys(zipFiles).some((key) => key === path || key === `${path}/`)) return false;

    await onCreateFile(path, fileName.toLowerCase().endsWith(".md") ? NEW_MARKDOWN : "");
    return true;
  };

  const handleRenameFolder = (path: string, name: string): Promise<boolean> =>
    onRenamePath(path, joinPath(parentPathOf(path), name));

  return (
    <>
      <section
        className={isPeeking ? styles.peekingPanel : styles.panel}
        role="dialog"
        aria-label="エディタ"
        data-print="hide"
      >
        <header className={styles.header}>
          {!hasZip && !isListMode ? (
            <div className={styles.fileHeader}>
              <button
                type="button"
                className={styles.iconButton}
                aria-label="ファイル構造一覧に戻る"
                onClick={() => {
                  setIsNoZipListMode(true);
                  setIsPickerOpen(false);
                }}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              {viewPath !== null ? (
                <span className={styles.viewName}>{viewPath}(見るだけ)</span>
              ) : (
              <div className={styles.tabs} role="tablist">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={tab.id === tabId}
                    className={tab.id === tabId ? styles.activeTab : styles.tab}
                    onClick={() => {
                      setViewPath(null);
                      setTabId(tab.id);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              )}
            </div>
          ) : isListMode ? (
            <p className={styles.title}>ファイル</p>
          ) : (
            <div className={styles.fileHeader}>
              <button
                type="button"
                className={styles.iconButton}
                aria-label="ファイル構造一覧に戻る"
                onClick={() => {
                  setEditPath(null);
                  setIsPickerOpen(false);
                }}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              {editPath !== null && (
                <form
                  className={styles.nameForm}
                  onSubmit={(event) => {
                    event.preventDefault();
                    void submitName();
                  }}
                >
                  <input
                    className={styles.nameInput}
                    aria-label="ファイル名"
                    value={nameDraft?.path === editPath ? nameDraft.value : baseNameOf(editPath)}
                    onChange={(event) => {
                      setNameDraft({ path: editPath, value: event.target.value });
                      setNameError(null);
                    }}
                  />
                  {nameDraft?.path === editPath && nameDraft.value !== baseNameOf(editPath) && (
                    <button type="submit" className={styles.iconButton} aria-label="ファイル名を変える">
                      <Check aria-hidden="true" />
                    </button>
                  )}
                </form>
              )}
            </div>
          )}

          <div className={styles.actions}>
            {!isListMode && viewPath === null && (
              <button
                type="button"
                className={styles.iconButton}
                aria-label="画像を選んで入れる"
                aria-expanded={isPickerOpen}
                onClick={() => setIsPickerOpen((current) => !current)}
              >
                <ImagePlus aria-hidden="true" />
              </button>
            )}
            {currentLive?.isEdited && (
              <button type="button" className={styles.iconButton} aria-label="元に戻す" onClick={currentLive.reset}>
                <RotateCcw aria-hidden="true" />
              </button>
            )}
            <button type="button" className={styles.iconButton} aria-label="編集後の zip をダウンロード" onClick={onDownload}>
              <Download aria-hidden="true" />
            </button>
            <button type="button" className={styles.iconButton} aria-label="閉じる" onClick={onClose}>
              <X aria-hidden="true" />
            </button>
          </div>
        </header>

        {isListMode ? (
          <div className={styles.treeArea}>
            <FileTree
              nodes={tree}
              onEdit={openFile}
              onDelete={(path, kind) => setDeleting({ path, kind })}
              onCreateFolder={handleCreateFolder}
              onCreateFile={handleCreateFile}
              onRenameFolder={handleRenameFolder}
              isReadOnly={!hasZip}
            />
          </div>
        ) : (
          <div className={styles.editor}>{renderEditor()}</div>
        )}

        {isPickerOpen && !isListMode && (
          <ImagePicker
            zipImages={zipImages}
            builtInImages={builtInImages}
            onSelect={insertImage}
            onAddFile={addImageFromFile}
          />
        )}

        {nameError && !isListMode && <p className={styles.error}>{nameError}</p>}
        {currentLive?.error && <p className={styles.error}>{currentLive.error}</p>}
      </section>

      {deleting && (
        <ConfirmModal
          title={deleting.kind === "folder" ? "フォルダを削除します" : "ファイルを削除します"}
          confirmLabel="削除する"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            const { path } = deleting;
            setDeleting(null);
            void onDeletePath(path);
          }}
        >
          {deleting.kind === "folder"
            ? `フォルダ「${deleting.path}」と、その中のすべてのファイルを削除します。`
            : `ファイル「${deleting.path}」を削除します。`}
          エディタの「ダウンロード」で保存していない内容は、消えます。
        </ConfirmModal>
      )}

      <button
        type="button"
        className={styles.eyeButton}
        aria-label="押している間、エディタを透明にして、スライドを見る"
        data-print="hide"
        onPointerEnter={startPeeking}
        onPointerLeave={stopPeeking}
        onPointerDown={startPeeking}
        onPointerUp={stopPeeking}
        onPointerCancel={stopPeeking}
      >
        <Eye aria-hidden="true" />
      </button>
    </>
  );
};
