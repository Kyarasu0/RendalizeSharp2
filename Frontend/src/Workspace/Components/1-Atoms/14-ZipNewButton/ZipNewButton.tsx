import { FilePlus } from "lucide-react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import styles from "./ZipNewButton.module.css";

interface Props {
  // 新しい資料を作ったあとに呼ぶ(エディタを開く)
  onCreated: () => void;
  // 文字を隠して、アイコンだけにするか(狭い場所用)
  isCompact?: boolean;
  // 縦幅を大きくするか(スライドモードの左下で使う)
  isLarge?: boolean;
}

const REPLACE_MESSAGE = "いまの zip は、新しい資料に置き換わります。よろしいですか?";

// 白紙の状態から、新しい資料を作って、エディタを開くボタン
export const ZipNewButton = ({ onCreated, isCompact = false, isLarge = false }: Props) => {
  const zip = useZip();

  const handleClick = async () => {
    // zip を使っているときは、置き換わる前に、確認する
    if (zip.bundle && !window.confirm(REPLACE_MESSAGE)) return;

    await zip.createNew();
    onCreated();
  };

  return (
    <button
      type="button"
      className={isLarge ? styles.largeButton : styles.button}
      title="新規作成"
      onClick={() => void handleClick()}
    >
      <FilePlus className={styles.icon} aria-hidden="true" />
      <span className={isCompact ? styles.hiddenLabel : undefined}>新規作成</span>
    </button>
  );
};
