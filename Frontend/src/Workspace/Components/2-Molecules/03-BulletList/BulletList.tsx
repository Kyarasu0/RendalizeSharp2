import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { resolveColor } from "../../../Functions/Palette/resolveColor";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./BulletList.module.css";

const DEFAULT_COLOR = "primary";

// 点つきのリスト(color は、点の色。font、fontSize、align も受け取る)
export const BulletList = ({ props, items }: ContentComponentProps) => {
  const { colorPalette } = useTheme();
  const textStyle = useTextStyle(props, { isTextColor: false });

  const listStyle = {
    ...textStyle,
    "--marker-color": resolveColor(props.color ?? DEFAULT_COLOR, colorPalette),
  } as CSSProperties;

  return (
    <ul className={styles.bulletList} style={listStyle}>
      {(items ?? []).map((item, index) => (
        <li key={index} className={styles.item}>
          {item}
        </li>
      ))}
    </ul>
  );
};
