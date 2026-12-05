import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { resolveColor } from "../../../Functions/Palette/resolveColor";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./Marker.module.css";

const DEFAULT_COLOR = "yellow";

// 文字にマーカーを引く(color は、マーカーの色。font、fontSize も受け取る)
export const Marker = ({ props, children }: ContentComponentProps) => {
  const { colorPalette } = useTheme();
  const markerColor = resolveColor(props.color ?? DEFAULT_COLOR, colorPalette);

  const textStyle = useTextStyle(props, { isTextColor: false });

  return (
    <mark className={styles.marker} style={{ ...textStyle, "--marker-color": markerColor } as CSSProperties}>
      {children}
    </mark>
  );
};
