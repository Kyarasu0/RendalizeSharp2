import { useZip } from "../../../../Core/Contexts/ZipContext";
import { ZipMarkdownSelect } from "../../1-Atoms/17-ZipMarkdownSelect/ZipMarkdownSelect";
import { ZipMenu } from "../14-ZipMenu/ZipMenu";
import styles from "./ZipHeaderControls.module.css";

interface Props {
  // 狭い場所では、ボタンの文字を隠す
  isCompact?: boolean;
  // 新規作成したあとに呼ぶ(エディタを開く)
  onCreated: () => void;
}

// ヘッダーに置く、zip の操作(zip の操作メニューと、zip の中の md を選ぶメニュー)
export const ZipHeaderControls = ({ isCompact = false, onCreated }: Props) => {
  const { bundle } = useZip();

  return (
    <>
      {bundle && bundle.errors.length > 0 && (
        <span className={styles.errors} title={bundle.errors.join("\n")}>
          エラー {bundle.errors.length} 件
        </span>
      )}

      <ZipMenu isCompact={isCompact} onCreated={onCreated} />
      <ZipMarkdownSelect isCompact={isCompact} isLarge />
    </>
  );
};
