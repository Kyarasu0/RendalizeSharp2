import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import styles from "./LineTitle.module.css";

// 行頭の記号(# )で書く、大きな見出し
export const LineTitle = ({ children }: ContentComponentProps) => (
  <h1 className={styles.lineTitle}>{children}</h1>
);
