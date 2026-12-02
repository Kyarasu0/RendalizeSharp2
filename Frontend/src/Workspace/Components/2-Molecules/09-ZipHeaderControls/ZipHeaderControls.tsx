import { FileArchive } from "lucide-react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import { ConfirmButton } from "../10-ConfirmButton/ConfirmButton";
import { ZipMarkdownSelect } from "../../1-Atoms/17-ZipMarkdownSelect/ZipMarkdownSelect";
import { ZipSelect } from "../../1-Atoms/16-ZipSelect/ZipSelect";
import { ZipNewButton } from "../../1-Atoms/14-ZipNewButton/ZipNewButton";
import { ZipUploadButton } from "../../1-Atoms/13-ZipUploadButton/ZipUploadButton";
import {
  navigateToFile,
  useIsRootPath,
} from "../../../Functions/Interaction/useLocationSearch";
import styles from "./ZipHeaderControls.module.css";

interface Props {
  // 狭い場所では、ボタンの文字と zip の名前を隠す
  isCompact?: boolean;
  // 新規作成したあとに呼ぶ(エディタを開く)
  onCreated: () => void;
}

// ヘッダーに置く、zip の操作(使っている zip の名前とクリア、新規作成、アップロード)
export const ZipHeaderControls = ({ isCompact = false, onCreated }: Props) => {
  const { bundle, clear, savedNames } = useZip();
  const isRoot = useIsRootPath();

  return (
    <>
      {bundle && (
        <span className={styles.chip} role="status">
          <FileArchive className={styles.icon} aria-hidden="true" />
          {!isCompact && !(isRoot && savedNames.length > 0) && (
            <span className={styles.fileName}>{bundle.fileName}</span>
          )}
          {bundle.errors.length > 0 && (
            <span className={styles.errors} title={bundle.errors.join("\n")}>
              エラー {bundle.errors.length} 件
            </span>
          )}
          <ConfirmButton
            label="クリア"
            className={styles.clearButton}
            title="zip をクリアします"
            message={
              <>
                zip「{bundle.fileName}
                」をクリアします。エディタの「ダウンロード」で保存していない編集は、消えます。
              </>
            }
            confirmLabel="クリアする"
            onConfirm={() => {
              void clear();
              navigateToFile(null);
            }}
          />
        </span>
      )}

      <ZipSelect isCompact={isCompact} isLarge />
      <ZipMarkdownSelect isCompact={isCompact} isLarge />
      {isRoot && (
        <>
          <ZipNewButton isCompact={isCompact} isLarge onCreated={onCreated} />
          <ZipUploadButton isCompact={isCompact} isLarge />
        </>
      )}
    </>
  );
};
