import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import styles from "./BulletList.module.css";

// 点つきのリスト
export const BulletList = ({ items }: ContentComponentProps) => (
  <ul className={styles.bulletList}>
    {(items ?? []).map((item, index) => (
      <li key={index} className={styles.item}>
        {item}
      </li>
    ))}
  </ul>
);
