import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { InlineText } from "../../1-Atoms/06-InlineText/InlineText";
import styles from "./Stack.module.css";

// \Stack{一つ目 ::: 二つ目 ::: 三つ目} のように書く、小さなカードの積み重ね
export const Stack = ({ text }: ContentComponentProps) => {
  const items = text
    .split(":::")
    .map((item) => item.trim())
    .filter((item) => item !== "");

  return (
    <div className={styles.stack}>
      {items.map((item, index) => (
        <div key={index} className={styles.miniCard}>
          <div>
            <InlineText text={item} />
          </div>
        </div>
      ))}
    </div>
  );
};
