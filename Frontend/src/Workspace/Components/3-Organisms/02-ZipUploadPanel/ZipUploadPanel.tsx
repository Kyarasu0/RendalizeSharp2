import type { ChangeEvent } from "react";
import { TriangleAlert, Upload } from "lucide-react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import { ConfirmButton } from "../../2-Molecules/10-ConfirmButton/ConfirmButton";
import styles from "./ZipUploadPanel.module.css";

const MAX_LISTED_CODE_FILES = 5;

// zip のアップロードと、クリアの画面(カードとして、領域の先頭に \ZipUploadPanel と書く)
export const ZipUploadPanel = ({ children }: ContentComponentProps) => {
  const zip = useZip();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // 同じファイルをもう一度選べるように、選択を空に戻す
    event.target.value = "";

    if (file) void zip.upload(file);
  };

  return (
    <section className={styles.panel}>
      <div className={styles.description}>{children}</div>

      <div className={styles.controls}>
        <label className={styles.uploadButton}>
          <Upload aria-hidden="true" />
          <span>zip を選ぶ</span>
          <input
            className={styles.fileInput}
            type="file"
            accept=".zip,application/zip"
            onChange={handleFileChange}
          />
        </label>

        {zip.bundle && (
          <ConfirmButton
            label="クリア"
            className={styles.clearButton}
            title="zip をクリアします"
            message={
              <>
                zip「{zip.bundle.fileName}」をクリアします。エディタの「ダウンロード」で保存していない編集は、消えます。
              </>
            }
            confirmLabel="クリアする"
            onConfirm={() => void zip.clear()}
          />
        )}
      </div>

      {zip.status === "loading" && <p className={styles.message}>保存した zip を探しています...</p>}

      {zip.status === "awaiting-confirmation" && zip.pending && (
        <div className={styles.confirmation} role="alertdialog" aria-label="コードを含む zip の確認">
          <p className={styles.warning}>
            <TriangleAlert aria-hidden="true" />
            <span>
              「{zip.pending.fileName}」には、コードが含まれています。信頼できる zip のときだけ、読み込んでください。
            </span>
          </p>
          <ul className={styles.codeFiles}>
            {zip.pending.codeFileNames.slice(0, MAX_LISTED_CODE_FILES).map((name) => (
              <li key={name}>{name}</li>
            ))}
            {zip.pending.codeFileNames.length > MAX_LISTED_CODE_FILES && (
              <li>ほか {zip.pending.codeFileNames.length - MAX_LISTED_CODE_FILES} 個</li>
            )}
          </ul>
          <div className={styles.controls}>
            <button type="button" className={styles.uploadButton} onClick={() => void zip.confirmPending()}>
              読み込む
            </button>
            <button type="button" className={styles.clearButton} onClick={zip.cancelPending}>
              やめる
            </button>
          </div>
        </div>
      )}

      {zip.status === "ready" && zip.bundle && (
        <p className={styles.message}>
          読み込み済み: {zip.bundle.fileName}(md {Object.keys(zip.bundle.markdowns).length} 個、部品{" "}
          {Object.keys(zip.bundle.components).length} 個)
        </p>
      )}

      {zip.message && <p className={styles.error}>{zip.message}</p>}

      {zip.bundle && zip.bundle.errors.length > 0 && (
        <ul className={styles.errorList}>
          {zip.bundle.errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
    </section>
  );
};
