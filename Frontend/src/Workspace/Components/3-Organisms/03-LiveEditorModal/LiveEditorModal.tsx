import { useState } from "react";
import type { PointerEvent } from "react";
import { Download, Eye, RotateCcw, X } from "lucide-react";
import type { LiveText } from "../../../Functions/Interaction/useLiveText";
import { CodeEditor } from "../../2-Molecules/05-CodeEditor/CodeEditor";
import styles from "./LiveEditorModal.module.css";

interface Props {
  markdownLabel: string;
  markdown: LiveText;
  settingLabel: string;
  setting: LiveText;
  // zip の中のコード(path → 本文)。zip がないときは、空
  codeFiles: Record<string, string>;
  onCodeChange: (path: string, text: string) => void;
  onDownload: () => void;
  onClose: () => void;
}

type TabId = "markdown" | "setting" | `code:${string}`;

// md、Setting、zip の部品(TSX)を編集するモーダル。目のアイコンを押している間は、透明になる
export const LiveEditorModal = ({
  markdownLabel,
  markdown,
  settingLabel,
  setting,
  codeFiles,
  onCodeChange,
  onDownload,
  onClose,
}: Props) => {
  const [tabId, setTabId] = useState<TabId>("markdown");
  const [isPeeking, setIsPeeking] = useState(false);

  const codePaths = Object.keys(codeFiles);
  const tabs: { id: TabId; label: string }[] = [
    { id: "markdown", label: markdownLabel },
    { id: "setting", label: settingLabel },
    ...codePaths.map((path) => ({ id: `code:${path}` as const, label: path })),
  ];

  // マウスは、乗せている間だけ透明にする(タッチは、押している間だけ)
  const startPeeking = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && event.type === "pointerdown") return;
    setIsPeeking(true);
  };
  const stopPeeking = () => setIsPeeking(false);

  const renderEditor = () => {
    if (tabId === "markdown") {
      return (
        <CodeEditor
          key="markdown"
          label="md"
          language="markdown"
          initialValue={markdown.text}
          onChange={markdown.setText}
        />
      );
    }

    if (tabId === "setting") {
      return (
        <CodeEditor
          key={`setting:${settingLabel}`}
          label="Setting"
          language="markdown"
          initialValue={setting.text}
          onChange={setting.setText}
        />
      );
    }

    const path = tabId.slice("code:".length);
    return (
      <CodeEditor
        key={tabId}
        label={path}
        language="tsx"
        initialValue={codeFiles[path] ?? ""}
        onChange={(text) => onCodeChange(path, text)}
      />
    );
  };

  const currentLive = tabId === "markdown" ? markdown : tabId === "setting" ? setting : null;

  return (
    <>
      <section
        className={isPeeking ? styles.peekingPanel : styles.panel}
        role="dialog"
        aria-label="エディタ"
        data-print="hide"
      >
        <header className={styles.header}>
          <div className={styles.tabs} role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tab.id === tabId}
                className={tab.id === tabId ? styles.activeTab : styles.tab}
                onClick={() => setTabId(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className={styles.actions}>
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

        <div className={styles.editor}>{renderEditor()}</div>

        {currentLive?.error && <p className={styles.error}>{currentLive.error}</p>}
      </section>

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
