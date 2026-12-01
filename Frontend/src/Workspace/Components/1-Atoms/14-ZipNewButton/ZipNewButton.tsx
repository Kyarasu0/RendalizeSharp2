import { FilePlus } from "lucide-react";
import { createDraft } from "../../../Functions/Editor/drafts";
import { navigateToFile } from "../../../Functions/Interaction/useLocationSearch";
import styles from "./ZipNewButton.module.css";

interface Props {
  // 新しい資料を作ったあとに呼ぶ(エディタを開く)
  onCreated: () => void;
  // 文字を隠して、アイコンだけにするか(狭い場所用)
  isCompact?: boolean;
  // 縦幅を大きくするか(スライドモードの左下で使う)
  isLarge?: boolean;
}

// 白紙の状態から、新しい資料(file1、file2 ... という名前の作りかけ)を作って、エディタを開くボタン。
// アドレスは ?file=file1 になる。ホームに戻っても、?file=file1 を開けば、続きが見える
export const ZipNewButton = ({ onCreated, isCompact = false, isLarge = false }: Props) => {
  const handleClick = () => {
    navigateToFile(createDraft());
    onCreated();
  };

  return (
    <button type="button" className={isLarge ? styles.largeButton : styles.button} title="新規作成" onClick={handleClick}>
      <FilePlus className={styles.icon} aria-hidden="true" />
      <span className={isCompact ? styles.hiddenLabel : undefined}>新規作成</span>
    </button>
  );
};
