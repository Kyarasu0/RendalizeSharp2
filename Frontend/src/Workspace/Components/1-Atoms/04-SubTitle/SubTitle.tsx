import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import styles from "./SubTitle.module.css";

// 行頭の記号(## )で書く、小さな見出し
export const SubTitle = ({ children }: ContentComponentProps) => (
  <h2 className={styles.subTitle}>{children}</h2>
);
