import type { CSSProperties } from "react";
import { Sparkles } from "lucide-react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { renderIcon } from "../../../Functions/Icon/renderIcon";
import { resolveColor } from "../../../Functions/Palette/resolveColor";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./IconList.module.css";

const DEFAULT_COLOR = "primary";

// 行の先頭に、同じアイコンがつくリスト(icon=Rocket、color=red で指定する。color は、アイコンの色。font、fontSize、align も受け取る)
export const IconList = ({ props, items }: ContentComponentProps) => {
  const { colorPalette } = useTheme();

  const textStyle = useTextStyle(props, { isTextColor: false });

  const listStyle = {
    ...textStyle,
    "--icon-color": resolveColor(props.color ?? DEFAULT_COLOR, colorPalette),
  } as CSSProperties;

  return (
    <ul className={styles.iconList} style={listStyle}>
      {(items ?? []).map((item, index) => (
        <li key={index} className={styles.item}>
          {renderIcon(props.icon, styles.icon, Sparkles)}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
};
