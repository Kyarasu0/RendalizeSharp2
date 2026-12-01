import type { CSSProperties } from "react";
import { Sparkles } from "lucide-react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { renderIcon } from "../../../Functions/Icon/renderIcon";
import { resolveColor } from "../../../Functions/Palette/resolveColor";
import styles from "./ColorIcon.module.css";

const DEFAULT_COLOR = "yellow";

// 色のついた箱に、アイコンと文字を入れる(\ColorIcon(icon=Lightbulb, color=yellow){ひらめき})。
// style=outline のときは、白い箱に、色の枠とアイコンにする
export const ColorIcon = ({ props, children }: ContentComponentProps) => {
  const { colorPalette } = useTheme();

  const boxStyle = {
    "--box-color": resolveColor(props.color ?? DEFAULT_COLOR, colorPalette),
  } as CSSProperties;

  return (
    <span className={props.style === "outline" ? styles.outlineIcon : styles.colorIcon} style={boxStyle}>
      {renderIcon(props.icon, styles.icon, Sparkles)}
      <span>{children}</span>
    </span>
  );
};
