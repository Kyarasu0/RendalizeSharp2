import type { ChangeEvent } from "react";
import { Upload } from "lucide-react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import styles from "./ZipUploadButton.module.css";

interface Props {
  // 文字を隠して、アイコンだけにするか(狭い場所用)
  isCompact?: boolean;
  // 縦幅を大きくするか(スライドモードの左下で使う)
  isLarge?: boolean;
}

// zip のファイルを選んで、アップロードするボタン(読み込みは、ZipProvider が行う)
export const ZipUploadButton = ({ isCompact = false, isLarge = false }: Props) => {
  const zip = useZip();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // 同じファイルをもう一度選べるように、選択を空に戻す
    event.target.value = "";

    if (file) void zip.upload(file);
  };

  return (
    <label className={isLarge ? styles.largeButton : styles.button} title="zip をアップロード">
      <Upload className={styles.icon} aria-hidden="true" />
      <span className={isCompact ? styles.hiddenLabel : undefined}>zip をアップロード</span>
      <input className={styles.fileInput} type="file" accept=".zip,application/zip" onChange={handleFileChange} />
    </label>
  );
};
