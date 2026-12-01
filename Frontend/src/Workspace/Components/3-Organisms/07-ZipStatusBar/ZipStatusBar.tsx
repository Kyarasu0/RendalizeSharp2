import type { ChangeEvent } from "react";
import { FileArchive, TriangleAlert, Upload } from "lucide-react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import styles from "./ZipStatusBar.module.css";

// 画面の左下に、いつも出る帯。
//   zip を使っていないとき: zip をアップロードするボタン
//   コードを含む zip を選んだとき: 読み込んでよいかの確認
//   zip を使っているとき: 使っている zip の名前(紹介ページへ戻る、クリア)
export const ZipStatusBar = () => {
  const zip = useZip();
  const { bundle, clear } = zip;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // 同じファイルをもう一度選べるように、選択を空に戻す
    event.target.value = "";

    if (file) void zip.upload(file);
  };

  if (zip.status === "loading") return null;

  if (zip.status === "awaiting-confirmation" && zip.pending) {
    return (
      <div className={styles.statusBar} role="alertdialog" aria-label="コードを含む zip の確認" data-print="hide">
        <TriangleAlert className={styles.warningIcon} aria-hidden="true" />
        <span className={styles.fileName}>「{zip.pending.fileName}」にはコードが含まれています。信頼できるときだけ読み込んでください</span>
        <button type="button" className={styles.primaryButton} onClick={() => void zip.confirmPending()}>
          読み込む
        </button>
        <button type="button" className={styles.clearButton} onClick={zip.cancelPending}>
          やめる
        </button>
      </div>
    );
  }

  if (!bundle) {
    return (
      <div className={styles.statusBar} data-print="hide">
        <label className={styles.primaryButton}>
          <Upload className={styles.buttonIcon} aria-hidden="true" />
          <span>zip をアップロード</span>
          <input
            className={styles.fileInput}
            type="file"
            accept=".zip,application/zip"
            onChange={handleFileChange}
          />
        </label>

        {zip.message && <span className={styles.errors}>{zip.message}</span>}
      </div>
    );
  }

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
