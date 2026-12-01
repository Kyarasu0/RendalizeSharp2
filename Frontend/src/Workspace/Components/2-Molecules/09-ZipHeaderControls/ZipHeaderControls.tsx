import { FileArchive } from "lucide-react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import { ZipNewButton } from "../../1-Atoms/14-ZipNewButton/ZipNewButton";
import { ZipUploadButton } from "../../1-Atoms/13-ZipUploadButton/ZipUploadButton";
import styles from "./ZipHeaderControls.module.css";

interface Props {
  // 狭い場所では、ボタンの文字と zip の名前を隠す
  isCompact?: boolean;
  // 新規作成したあとに呼ぶ(エディタを開く)
  onCreated: () => void;
}

// ヘッダーに置く、zip の操作(使っている zip の名前とクリア、新規作成、アップロード)
export const ZipHeaderControls = ({ isCompact = false, onCreated }: Props) => {
  const { bundle, clear } = useZip();

  return (
    <>
      {bundle && (
        <span className={styles.chip} role="status">
          <FileArchive className={styles.icon} aria-hidden="true" />
          {!isCompact && <span className={styles.fileName}>{bundle.fileName}</span>}
          {bundle.errors.length > 0 && (
            <span className={styles.errors} title={bundle.errors.join("\n")}>
              エラー {bundle.errors.length} 件
            </span>
          )}
          <button type="button" className={styles.clearButton} onClick={() => void clear()}>
            クリア
          </button>
        </span>
      )}

      <ZipNewButton isCompact={isCompact} onCreated={onCreated} />
      <ZipUploadButton isCompact={isCompact} />
    </>
  );
};
