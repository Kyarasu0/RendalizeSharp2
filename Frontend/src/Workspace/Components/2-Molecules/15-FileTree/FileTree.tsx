import { useState } from "react";
import type { FormEvent } from "react";
import {
  Check,
  File as FileIcon,
  FilePlus,
  Folder,
  FolderPlus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { isEditablePath, isFixedFolder, isValidName } from "../../../Functions/Editor/fileTree";
import type { FileNode } from "../../../Functions/Editor/fileTree";
import styles from "./FileTree.module.css";

interface Props {
  nodes: FileNode[];
  // ファイルを、編集モードで開く(ペンのボタン)
  onEdit: (path: string) => void;
  // ファイルか、フォルダを消す(ゴミ箱のボタン)
  onDelete: (path: string, kind: "folder" | "file") => void;
  // folder の直下に、フォルダを作る("" はいちばん上)。同じ名前があるときは false
  onCreateFolder: (parent: string, name: string) => Promise<boolean>;
  // folder の直下に、ファイルを作る。同じ名前があるときは false
  onCreateFile: (parent: string, name: string) => Promise<boolean>;
  // フォルダの名前を変える。同じ名前があるときは false
  onRenameFolder: (path: string, name: string) => Promise<boolean>;
  // 見るだけ(zip がないとき)。ペンで編集は開けるが、削除、名前の変更、「+」は出さない
  isReadOnly?: boolean;
}

// 名前を入力している最中の状態
type Draft =
  | { kind: "folder" | "file"; parent: string }
  | { kind: "rename"; path: string };

// zip の中のファイル構造を、tree で見せる(ファイル構造一覧モード)。
// 各ファイルの横に、ペン(編集)とゴミ箱。フォルダの直下には、+ (フォルダ、ファイルを作る)。
// フォルダで変えられるのは、削除と名前だけ
export const FileTree = ({
  nodes,
  onEdit,
  onDelete,
  onCreateFolder,
  onCreateFile,
  onRenameFolder,
  isReadOnly = false,
}: Props) => {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [value, setValue] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const startDraft = (next: Draft, initialValue = "") => {
    setDraft(next);
    setValue(initialValue);
    setMessage(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;

    const name = value;
    if (!isValidName(name)) {
      setMessage("名前に使えない文字があります(空、/、\\、先頭の . は使えません)");
      return;
    }

    const isDone =
      draft.kind === "rename"
        ? await onRenameFolder(draft.path, name)
        : draft.kind === "folder"
          ? await onCreateFolder(draft.parent, name)
          : await onCreateFile(draft.parent, name);

    if (isDone) setDraft(null);
    else setMessage("同じ名前があります(または、ファイルの名前に使えません)");
  };

  const renderForm = (placeholder: string) => (
    <form className={styles.form} onSubmit={(event) => void submit(event)}>
      <input
        className={styles.input}
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        autoFocus
        onChange={(event) => setValue(event.target.value)}
      />
      <button type="submit" className={styles.smallButton} aria-label="決定">
        <Check aria-hidden="true" />
      </button>
      <button
        type="button"
        className={styles.smallButton}
        aria-label="やめる"
        onClick={() => setDraft(null)}
      >
        <X aria-hidden="true" />
      </button>
    </form>
  );

  const renderNodes = (list: FileNode[]) => (
    <ul className={styles.list}>
      {list.map((node) => {
        if (node.kind === "file") {
          return (
            <li key={node.path} className={styles.row}>
              <FileIcon className={styles.icon} aria-hidden="true" />
              <span className={styles.name}>{node.name}</span>
              {isEditablePath(node.path) && (
                <button
                  type="button"
                  className={`${styles.smallButton} ${styles.editColor}`}
                  aria-label={`${node.path} を編集`}
                  title="編集"
                  onClick={() => onEdit(node.path)}
                >
                  <Pencil aria-hidden="true" />
                </button>
              )}
              {!isReadOnly && (
                <button
                  type="button"
                  className={`${styles.smallButton} ${styles.deleteColor}`}
                  aria-label={`${node.path} を削除`}
                  title="削除"
                  onClick={() => onDelete(node.path, "file")}
                >
                  <Trash2 aria-hidden="true" />
                </button>
              )}
            </li>
          );
        }

        const isRenaming = draft?.kind === "rename" && draft.path === node.path;
        const isCreating =
          draft !== null && draft.kind !== "rename" && draft.parent === node.path;

        return (
          <li key={node.path}>
            <div className={styles.row}>
              <Folder className={node.isHint ? styles.hintIcon : styles.icon} aria-hidden="true" />
              {isRenaming ? (
                renderForm("フォルダの名前")
              ) : (
                <>
                  <span className={node.isHint ? styles.hintName : styles.folderName}>{node.name}</span>
                  {/* どこに足すかが、すぐわかるように、足すボタンは、フォルダの行に置く(編集、削除のボタンの横) */}
                  {!isReadOnly && (
                    <>
                      <button
                        type="button"
                        className={`${styles.smallButton} ${styles.addColor}`}
                        aria-label={`${node.path} の直下にフォルダを作る`}
                        title="このフォルダの中に、フォルダを作る"
                        onClick={() => startDraft({ kind: "folder", parent: node.path })}
                      >
                        <FolderPlus aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className={`${styles.smallButton} ${styles.addColor}`}
                        aria-label={`${node.path} の直下にファイルを作る`}
                        title="このフォルダの中に、ファイルを作る"
                        onClick={() => startDraft({ kind: "file", parent: node.path })}
                      >
                        <FilePlus aria-hidden="true" />
                      </button>
                    </>
                  )}
                  {!isReadOnly && !node.isHint && !isFixedFolder(node.path) && (
                    <>
                      <button
                        type="button"
                        className={`${styles.smallButton} ${styles.editColor}`}
                        aria-label={`フォルダ ${node.path} の名前を変える`}
                        title="名前を変える"
                        onClick={() =>
                          startDraft({ kind: "rename", path: node.path }, node.name)
                        }
                      >
                        <Pencil aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className={`${styles.smallButton} ${styles.deleteColor}`}
                        aria-label={`フォルダ ${node.path} を削除`}
                        title="削除"
                        onClick={() => onDelete(node.path, "folder")}
                      >
                        <Trash2 aria-hidden="true" />
                      </button>
                    </>
                  )}
                </>
              )}
            </div>

            <div className={styles.children}>
              {isCreating &&
                renderForm(draft.kind === "folder" ? "フォルダの名前" : "ファイルの名前(.md など)")}
              {renderNodes(node.children)}
            </div>
          </li>
        );
      })}
    </ul>
  );

  const isCreatingAtTop = draft !== null && draft.kind === "folder" && draft.parent === "";

  return (
    <div className={styles.tree}>
      {renderNodes(nodes)}

      {isReadOnly ? null : isCreatingAtTop ? (
        renderForm("フォルダの名前")
      ) : (
        <div className={styles.addRow}>
          <button
            type="button"
            className={`${styles.smallButton} ${styles.addColor}`}
            aria-label="いちばん上にフォルダを作る"
            title="いちばん上に、フォルダを作る"
            onClick={() => startDraft({ kind: "folder", parent: "" })}
          >
            <FolderPlus aria-hidden="true" />
          </button>
          <span className={styles.hintName}>いちばん上にフォルダを作る</span>
        </div>
      )}

      {message && (
        <p className={styles.message} role="alert">
          {message}
        </p>
      )}
    </div>
  );
};
