import { FileArchive } from "lucide-react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import styles from "./ZipStatusBar.module.css";

// zip を使っているときに、画面の左下に出る(紹介ページへ戻る、クリア)
export const ZipStatusBar = () => {
  const { bundle, clear } = useZip();

  if (!bundle) return null;

  return (
    <div className={styles.statusBar} role="status" data-print="hide">
      <FileArchive className={styles.icon} aria-hidden="true" />
      <span className={styles.fileName}>{bundle.fileName}</span>

      {bundle.errors.length > 0 && (
        <span className={styles.errors} title={bundle.errors.join("\n")}>
          エラー {bundle.errors.length} 件
        </span>
      )}

      <a className={styles.link} href={`${import.meta.env.BASE_URL}?file=Introduction.md`}>
        紹介ページ
      </a>

      <button type="button" className={styles.clearButton} onClick={() => void clear()}>
        クリア
      </button>
    </div>
  );
};
