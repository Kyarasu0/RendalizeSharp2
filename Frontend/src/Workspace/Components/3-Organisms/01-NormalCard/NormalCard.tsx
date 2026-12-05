import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { resolveColor } from "../../../Functions/Palette/resolveColor";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./NormalCard.module.css";

const DEFAULT_BACKGROUND = "surface";
const DEFAULT_COLOR = "text";

// 領域に入れる内容を、まとめる枠(background、color、font、fontSize、align、padding(small | medium | large)を指定できる)
const PADDINGS = new Set(["small", "medium", "large"]);
export const NormalCard = ({ props, children }: ContentComponentProps) => {
  const { colorPalette } = useTheme();

  const { fontFamily, fontSize } = useTextStyle(props);

  const cardStyle = {
    fontFamily,
    fontSize,
    "--card-background": resolveColor(props.background ?? DEFAULT_BACKGROUND, colorPalette),
    "--card-color": resolveColor(props.color ?? DEFAULT_COLOR, colorPalette),
    textAlign: props.align,
    ...(PADDINGS.has(props.padding ?? "") ? { "--card-padding": `var(--space-${props.padding})` } : {}),
  } as CSSProperties;

  return (
    // data-fit-bounds: 中身がこの枠からはみ出したら、ページ全体を縮める目印(FitBox が見る)
    <section className={styles.card} style={cardStyle} data-fit-bounds="">
      {children}
    </section>
  );
};
