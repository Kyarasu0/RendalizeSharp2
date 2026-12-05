import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  FileArchive,
  FilePlus,
  FileText,
  Trash2,
  Upload,
} from "lucide-react";
import type { ChangeEvent } from "react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import { findZipMarkdownPath } from "../../../Functions/Zip/assets";
import { listZipMarkdownPaths } from "../../../Functions/Zip/listMarkdowns";
import {
  navigateToFile,
  useLocationSearch,
} from "../../../Functions/Interaction/useLocationSearch";
import { ExpandButton } from "../../1-Atoms/18-ExpandButton/ExpandButton";
import { ConfirmModal } from "../../1-Atoms/15-ConfirmModal/ConfirmModal";
import styles from "./ZipMenu.module.css";

interface Props {
  // 狭い場所では、ボタンの文字を隠して、アイコンだけにする
  isCompact?: boolean;
  // 新規作成したあとに呼ぶ(エディタを開く)
  onCreated: () => void;
  // true にすると、メニューを上向きに開く(画面の下に置くとき)
  opensUpward?: boolean;
  // "remote": リモコンの中に置く、円形アイコンのボタン(hover で伸びる)
  variant?: "header" | "remote";
}

const baseNameOf = (path: string): string => path.split("/").pop() ?? path;

// zip の操作を1つにまとめたメニュー。
//   新規作成 / zip をアップロード / 保存してある zip の一覧(プルダウン)
// 一覧の1行は「zip 名 + 四角いゴミ箱」。zip の行を押すと、その zip の md の一覧が、インデントして開く
// (開くのは、いつも1つだけ)。md を押すと、その md を表示する
export const ZipMenu = ({
  isCompact = false,
  onCreated,
  opensUpward = false,
  variant = "header",
}: Props) => {
  const zip = useZip();
  const [isOpen, setIsOpen] = useState(false);
  // プルダウンを開いている zip の名前(いつも1つだけ)
  const [expandedName, setExpandedName] = useState<string | null>(null);
  // 使っていない zip の md の一覧(開いたときに、保存から読む)
  const [loaded, setLoaded] = useState<{ name: string; paths: string[] } | null>(
    null,
  );
  const [deletingName, setDeletingName] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { bundle, savedNames } = zip;
  const requestedFile = new URLSearchParams(useLocationSearch()).get("file");

  // 外を押すか、Esc で閉じる
  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("pointerdown", closeOnOutside);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("pointerdown", closeOnOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  // 使っていない zip を開いたときは、その中の md を、保存から読む
  useEffect(() => {
    if (expandedName === null || expandedName === bundle?.fileName) return;

    let isCancelled = false;
    listZipMarkdownPaths(expandedName)
      .then((paths) => {
        if (!isCancelled) setLoaded({ name: expandedName, paths });
      })
      .catch(() => {
        if (!isCancelled) setLoaded({ name: expandedName, paths: [] });
      });

    return () => {
      isCancelled = true;
    };
  }, [expandedName, bundle?.fileName]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // 同じファイルをもう一度選べるように、選択を空に戻す
    event.target.value = "";

    if (file) void zip.upload(file);
  };

  const toggleMenu = () => {
    if (!isOpen) setExpandedName(bundle?.fileName ?? null);
    setIsOpen((current) => !current);
  };

  const pathsOf = (name: string): string[] | null => {
    if (name === bundle?.fileName) return Object.keys(bundle.markdowns).sort();
    return loaded?.name === name ? loaded.paths : null;
  };

  const currentPath =
    bundle && requestedFile !== null
      ? findZipMarkdownPath(bundle.markdowns, bundle.mainMarkdown, requestedFile)
      : null;

  const openMarkdown = async (name: string, path: string) => {
    setIsOpen(false);
    if (name !== bundle?.fileName) await zip.select(name);
    navigateToFile(baseNameOf(path));
  };

  return (
    <div ref={rootRef} className={styles.root}>
      {variant === "remote" ? (
        <ExpandButton
          icon={<FileArchive />}
          label="zip 操作"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          isExpanded={isOpen}
          onClick={toggleMenu}
        />
      ) : (
        <button
          type="button"
          className={styles.button}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          title="zip の操作"
          onClick={toggleMenu}
        >
          <FileArchive className={styles.icon} aria-hidden="true" />
          <span className={isCompact ? styles.hiddenLabel : undefined}>
            zip 操作
          </span>
          <ChevronDown className={styles.chevron} aria-hidden="true" />
        </button>
      )}

      {/* 押したあとに、メニューが閉じても、ファイル選択が動くように、メニューの外に置く */}
      <input
        ref={fileInputRef}
        className={styles.fileInput}
        type="file"
        accept=".zip,application/zip"
        onChange={handleFileChange}
      />

      {isOpen && (
        <div
          className={opensUpward ? styles.listUpward : styles.list}
          role="menu" aria-label="zip の操作">
          <button
            type="button"
            role="menuitem"
            className={styles.item}
            onClick={() => {
              setIsOpen(false);
              void zip.createNew().then(onCreated);
            }}
          >
            <FilePlus className={styles.itemIcon} aria-hidden="true" />
            新規作成
          </button>
          <button
            type="button"
            role="menuitem"
            className={styles.item}
            onClick={() => {
              setIsOpen(false);
              fileInputRef.current?.click();
            }}
          >
            <Upload className={styles.itemIcon} aria-hidden="true" />
            zip をアップロード
          </button>

          {savedNames.length > 0 && (
            <>
              <p className={styles.heading}>保存してある zip</p>
              {savedNames.map((name) => {
                const isExpanded = expandedName === name;
                const paths = isExpanded ? pathsOf(name) : null;

                return (
                  <div key={name} className={styles.zipGroup}>
                    <div className={styles.zipRow}>
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        className={
                          bundle?.fileName === name
                            ? styles.activeItem
                            : styles.item
                        }
                        onClick={() => setExpandedName(isExpanded ? null : name)}
                      >
                        {isExpanded ? (
                          <ChevronDown className={styles.itemIcon} aria-hidden="true" />
                        ) : (
                          <ChevronRight className={styles.itemIcon} aria-hidden="true" />
                        )}
                        <span className={styles.itemLabel}>{name}</span>
                      </button>
                      <button
                        type="button"
                        className={styles.trashButton}
                        aria-label={`zip「${name}」を削除`}
                        title="この zip を削除"
                        onClick={() => setDeletingName(name)}
                      >
                        <Trash2 aria-hidden="true" />
                      </button>
                    </div>

                    {isExpanded && (
                      <ul className={styles.markdowns}>
                        {paths === null && (
                          <li className={styles.note}>読み込み中...</li>
                        )}
                        {paths?.length === 0 && (
                          <li className={styles.note}>md はありません</li>
                        )}
                        {paths?.map((path) => (
                          <li key={path}>
                            <button
                              type="button"
                              className={
                                bundle?.fileName === name && currentPath === path
                                  ? styles.activeMarkdown
                                  : styles.markdown
                              }
                              onClick={() => void openMarkdown(name, path)}
                            >
                              <FileText className={styles.itemIcon} aria-hidden="true" />
                              <span className={styles.itemLabel}>{path}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}

      {deletingName !== null && (
        <ConfirmModal
          title="zip を削除します"
          confirmLabel="削除する"
          onCancel={() => setDeletingName(null)}
          onConfirm={() => {
            const name = deletingName;
            const isActive = name === bundle?.fileName;
            setDeletingName(null);
            setExpandedName(null);
            void zip.remove(name);
            if (isActive) navigateToFile(null);
          }}
        >
          zip「{deletingName}
          」を削除します。エディタの「ダウンロード」で保存していない内容は、消えます。
        </ConfirmModal>
      )}
    </div>
  );
};
