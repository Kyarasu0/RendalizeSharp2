import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import styles from "./Paragraph.module.css";

// どの記号にも当たらない文章
export const Paragraph = ({ children }: ContentComponentProps) => (
  <div className={styles.paragraph}>{children}</div>
);
