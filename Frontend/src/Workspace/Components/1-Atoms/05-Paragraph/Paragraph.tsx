import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./Paragraph.module.css";

// どの記号にも当たらない文章(color、font、fontSize、align を受け取る)
export const Paragraph = ({ props, children }: ContentComponentProps) => (
  <div className={styles.paragraph} style={useTextStyle(props)}>
    {children}
  </div>
);
