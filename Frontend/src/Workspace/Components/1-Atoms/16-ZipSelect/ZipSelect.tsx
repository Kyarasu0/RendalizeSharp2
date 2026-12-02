import type { ChangeEvent } from "react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import styles from "./ZipSelect.module.css";

interface Props {
  // 狭い場所では、幅をおさえる
  isCompact?: boolean;
  // 縦幅を大きくするか(スライドモードの左下で使う)
  isLarge?: boolean;
}

// ブラウザに保存してある zip を選んで、使い始めるプルダウン(保存した zip がなければ、何も出さない)
export const ZipSelect = ({ isCompact = false, isLarge = false }: Props) => {
  const { savedNames, bundle, select } = useZip();

  if (savedNames.length === 0) return null;

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    if (event.target.value !== "") void select(event.target.value);
  };

  return (
    <select
      className={`${isLarge ? styles.largeSelect : styles.select} ${isCompact ? styles.compact : ""}`}
      aria-label="保存した zip を選ぶ"
      title="保存した zip を選ぶ"
      value={bundle && savedNames.includes(bundle.fileName) ? bundle.fileName : ""}
      onChange={handleChange}
    >
      {!(bundle && savedNames.includes(bundle.fileName)) && <option value="">保存した zip を選ぶ</option>}
      {savedNames.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  );
};
