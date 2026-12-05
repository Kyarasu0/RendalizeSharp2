import { TriangleAlert } from "lucide-react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import { DraftControls } from "../../2-Molecules/11-DraftControls/DraftControls";
import styles from "./ZipStatusBar.module.css";

interface Props {
  // いま開いている、作りかけの名前(なければ null。スライドモードだけで渡す)
  draftName?: string | null;
}

// 画面の左下に出る帯。zip の操作は ZipMenu に任せて、ここでは次の2つだけ出す。
//   コードを含む zip を選んだとき: 読み込んでよいかの確認
//   読み込めなかった理由、作りかけの操作(スライドモード)
export const ZipStatusBar = ({ draftName = null }: Props) => {
  const zip = useZip();

  if (zip.status === "loading") return null;

  if (zip.status === "awaiting-confirmation" && zip.pending) {
    return (
      <div
        className={styles.statusBar}
        role="alertdialog"
        aria-label="コードを含む zip の確認"
        data-print="hide"
      >
        <TriangleAlert className={styles.warningIcon} aria-hidden="true" />
        <span className={styles.fileName}>
          「{zip.pending.fileName}
          」にはコードが含まれています。信頼できるときだけ読み込んでください
        </span>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => void zip.confirmPending()}
        >
          読み込む
        </button>
        <button
          type="button"
          className={styles.clearButton}
          onClick={zip.cancelPending}
        >
          やめる
        </button>
      </div>
    );
  }

  if (zip.message || draftName) {
    return (
      <div className={styles.bareBar} data-print="hide">
        {draftName && <DraftControls draftName={draftName} />}
        {zip.message && (
          <span className={styles.errors} role="alert">
            {zip.message}
          </span>
        )}
      </div>
    );
  }

  return null;
};
