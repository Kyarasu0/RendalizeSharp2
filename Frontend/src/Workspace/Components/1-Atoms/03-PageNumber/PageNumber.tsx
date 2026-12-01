import type { CSSProperties } from "react";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { resolvePaletteValue } from "../../../Functions/Palette/resolvePaletteValue";
import styles from "./PageNumber.module.css";

interface Props {
  current: number;
  total: number;
  // 文字サイズパレットの名前(small など)か、rem の値
  size: string;
}

// ページ番号(2 / 5 のように出す)
export const PageNumber = ({ current, total, size }: Props) => {
  const { fontSizePalette } = useTheme();
  const fontSize = resolvePaletteValue(size, "font-size", fontSizePalette);

  return (
    <span className={styles.pageNumber} style={{ "--page-number-size": fontSize } as CSSProperties}>
      {current} / {total}
    </span>
  );
};
