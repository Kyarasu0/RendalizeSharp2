import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { resolveColor } from "../../../Functions/Palette/resolveColor";
import styles from "./Marker.module.css";

const DEFAULT_COLOR = "yellow";

// 文字にマーカーを引く
export const Marker = ({ props, children }: ContentComponentProps) => {
  const { colorPalette } = useTheme();
  const markerColor = resolveColor(props.color ?? DEFAULT_COLOR, colorPalette);

  return (
    <mark className={styles.marker} style={{ "--marker-color": markerColor } as CSSProperties}>
      {children}
    </mark>
  );
};
