import { useZip } from "../../../../Core/Contexts/ZipContext";
import { ZipMenu } from "../14-ZipMenu/ZipMenu";
import styles from "./ZipHeaderControls.module.css";

interface Props {
  // 新規作成したあとに呼ぶ(エディタを開く)
  onCreated: () => void;
}

// ヘッダーに置く、zip の操作(zip の操作メニュー(md の選択も、その中に入っている))
export const ZipHeaderControls = ({ onCreated }: Props) => {
  const { bundle } = useZip();

  return (
    <>
      {bundle && bundle.errors.length > 0 && (
        <span className={styles.errors} title={bundle.errors.join("\n")}>
          エラー {bundle.errors.length} 件
        </span>
      )}

      <ZipMenu variant="remote" onCreated={onCreated} />
    </>
  );
};
