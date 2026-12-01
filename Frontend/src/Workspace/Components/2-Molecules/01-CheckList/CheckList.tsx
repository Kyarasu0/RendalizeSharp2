import { SquareCheck } from "lucide-react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import styles from "./CheckList.module.css";

// 行頭の記号(- )で書く、チェックつきのリスト
export const CheckList = ({ items }: ContentComponentProps) => (
  <ul className={styles.checkList}>
    {(items ?? []).map((item, index) => (
      <li key={index} className={styles.item}>
        <SquareCheck className={styles.icon} aria-hidden="true" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);
