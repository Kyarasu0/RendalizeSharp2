import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { resolveColor } from "../../../Functions/Palette/resolveColor";
import styles from "./NormalCard.module.css";

const DEFAULT_BACKGROUND = "surface";
const DEFAULT_COLOR = "text";

// 領域に入れる内容を、まとめる枠(align、background、color を指定できる)
export const NormalCard = ({ props, children }: ContentComponentProps) => {
  const { colorPalette } = useTheme();

  const cardStyle = {
    "--card-background": resolveColor(props.background ?? DEFAULT_BACKGROUND, colorPalette),
    "--card-color": resolveColor(props.color ?? DEFAULT_COLOR, colorPalette),
    textAlign: props.align,
  } as CSSProperties;

  return (
    <section className={styles.card} style={cardStyle}>
      {children}
    </section>
  );
};
