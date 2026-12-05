import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { resolveColor } from "../../../Functions/Palette/resolveColor";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./NormalCard.module.css";

const DEFAULT_BACKGROUND = "surface";
const DEFAULT_COLOR = "text";

// 領域に入れる内容を、まとめる枠(background、color、font、fontSize、align(横。left | center | right)、valign(縦。top | center | bottom)、padding(small | medium | large)を指定できる)
const PADDINGS = new Set(["small", "medium", "large"]);
const VALIGNS: Record<string, string> = { top: "safe flex-start", center: "safe center", bottom: "safe flex-end" };
export const NormalCard = ({ props, children }: ContentComponentProps) => {
  const { colorPalette } = useTheme();

  const { fontFamily, fontSize } = useTextStyle(props);

  const cardStyle = {
    fontFamily,
    fontSize,
    "--card-background": resolveColor(props.background ?? DEFAULT_BACKGROUND, colorPalette),
    "--card-color": resolveColor(props.color ?? DEFAULT_COLOR, colorPalette),
    textAlign: props.align,
    justifyContent: VALIGNS[props.valign ?? ""],
    ...(PADDINGS.has(props.padding ?? "") ? { "--card-padding": `var(--space-${props.padding})` } : {}),
  } as CSSProperties;

  return (
    // data-fit-bounds: 中身がこの枠からはみ出したら、ページ全体を縮める目印(FitBox が見る)
    <section className={styles.card} style={cardStyle} data-fit-bounds="">
      {children}
    </section>
  );
};
