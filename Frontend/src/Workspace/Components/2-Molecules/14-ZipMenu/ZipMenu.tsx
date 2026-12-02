import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  FileArchive,
  FilePlus,
  Trash2,
  Upload,
} from "lucide-react";
import type { ChangeEvent } from "react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import { createDraft } from "../../../Functions/Editor/drafts";
import {
  navigateToFile,
  useIsRootPath,
} from "../../../Functions/Interaction/useLocationSearch";
import { ConfirmModal } from "../../1-Atoms/15-ConfirmModal/ConfirmModal";
import styles from "./ZipMenu.module.css";

interface Props {
  // 狭い場所では、ボタンの文字を隠して、アイコンだけにする
  isCompact?: boolean;
  // 新規作成したあとに呼ぶ(エディタを開く)
  onCreated: () => void;
}

// zip の操作を1つにまとめたメニュー(新規作成、zip をアップロード、保存した zip の選択、zip のクリア)。
// 新規作成、アップロード、zip の選択は、ルートだけに出す。クリアは、zip を使っているときに出す
export const ZipMenu = ({ isCompact = false, onCreated }: Props) => {
  const zip = useZip();
  const isRoot = useIsRootPath();
  const [isOpen, setIsOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { bundle, savedNames } = zip;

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

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // 同じファイルをもう一度選べるように、選択を空に戻す
    event.target.value = "";

    if (file) void zip.upload(file);
  };

  const canClear = bundle !== null;
  if (!isRoot && !canClear) return null;

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        type="button"
        className={styles.button}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title="zip の操作"
        onClick={() => setIsOpen((current) => !current)}
      >
        <FileArchive className={styles.icon} aria-hidden="true" />
        <span className={isCompact ? styles.hiddenLabel : undefined}>
          zip 操作
        </span>
        <ChevronDown className={styles.chevron} aria-hidden="true" />
      </button>

      {/* 押したあとに、メニューが閉じても、ファイル選択が動くように、メニューの外に置く */}
      <input
        ref={fileInputRef}
        className={styles.fileInput}
        type="file"
        accept=".zip,application/zip"
        onChange={handleFileChange}
      />

      {isOpen && (
        <div className={styles.list} role="menu" aria-label="zip の操作">
          {bundle && (
            <p className={styles.current}>使用中: {bundle.fileName}</p>
          )}

          {isRoot && (
            <>
              <button
                type="button"
                role="menuitem"
                className={styles.item}
                onClick={() => {
                  setIsOpen(false);
                  navigateToFile(createDraft());
                  onCreated();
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
                  <p className={styles.heading}>保存した zip を選ぶ</p>
                  {savedNames.map((name) => (
                    <button
                      key={name}
                      type="button"
                      role="menuitemradio"
                      aria-checked={bundle?.fileName === name}
                      className={
                        bundle?.fileName === name
                          ? styles.activeItem
                          : styles.item
                      }
                      onClick={() => {
                        setIsOpen(false);
                        void zip.select(name);
                      }}
                    >
                      <span className={styles.check}>
                        {bundle?.fileName === name && (
                          <Check aria-hidden="true" />
                        )}
                      </span>
                      <span className={styles.itemLabel}>{name}</span>
                    </button>
                  ))}
                </>
              )}
            </>
          )}

          {canClear && (
            <button
              type="button"
              role="menuitem"
              className={styles.dangerItem}
              onClick={() => {
                setIsOpen(false);
                setIsClearing(true);
              }}
            >
              <Trash2 className={styles.itemIcon} aria-hidden="true" />
              zip クリア
            </button>
          )}
        </div>
      )}

      {isClearing && bundle && (
        <ConfirmModal
          title="zip をクリアします"
          confirmLabel="クリアする"
          onCancel={() => setIsClearing(false)}
          onConfirm={() => {
            setIsClearing(false);
            void zip.clear();
            navigateToFile(null);
          }}
        >
          zip「{bundle.fileName}
          」をクリアします。エディタの「ダウンロード」で保存していない編集は、消えます。
        </ConfirmModal>
      )}
    </div>
  );
};
