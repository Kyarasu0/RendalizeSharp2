import { SquareCheck } from "lucide-react";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { resolveColor } from "../../../Functions/Palette/resolveColor";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./CheckList.module.css";

const DEFAULT_COLOR = "primary";

// 行頭の記号(- )で書く、チェックつきのリスト(color は、チェックの色。font、fontSize、align も受け取る)
export const CheckList = ({ props, items }: ContentComponentProps) => {
  const { colorPalette } = useTheme();
  const textStyle = useTextStyle(props, { isTextColor: false });

  const listStyle = {
    ...textStyle,
    "--icon-color": resolveColor(props.color ?? DEFAULT_COLOR, colorPalette),
  } as CSSProperties;

  return (
    <ul className={styles.checkList} style={listStyle}>
      {(items ?? []).map((item, index) => (
        <li key={index} className={styles.item}>
          <SquareCheck className={styles.icon} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
};
