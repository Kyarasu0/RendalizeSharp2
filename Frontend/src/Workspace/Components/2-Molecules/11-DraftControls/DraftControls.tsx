import { FilePen } from "lucide-react";
import { deleteDraft } from "../../../Functions/Editor/drafts";
import { navigateToFile } from "../../../Functions/Interaction/useLocationSearch";
import { ConfirmButton } from "../10-ConfirmButton/ConfirmButton";
import styles from "./DraftControls.module.css";

interface Props {
  // いま開いている、作りかけの名前(file1 など)
  draftName: string;
  // 狭い場所では、名前を隠す
  isCompact?: boolean;
}

// 作りかけを開いているときに出る、名前と、削除のボタン(消すと、ホームに戻る)
export const DraftControls = ({ draftName, isCompact = false }: Props) => (
  <span className={styles.chip} role="status">
    <FilePen className={styles.icon} aria-hidden="true" />
    {!isCompact && <span className={styles.name}>{draftName}</span>}

    <ConfirmButton
      label="削除"
      className={styles.deleteButton}
      title={`作りかけ「${draftName}」を削除します`}
      message={
        <>
          エディタの「ダウンロード」で保存していない内容は、消えます。消したあとは、ホームに戻ります。
        </>
      }
      confirmLabel="削除する"
      onConfirm={() => {
        deleteDraft(draftName);
        navigateToFile(null);
      }}
    />
  </span>
);
