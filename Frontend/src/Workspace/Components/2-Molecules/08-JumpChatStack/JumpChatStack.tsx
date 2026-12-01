import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { InlineText } from "../../1-Atoms/06-InlineText/InlineText";
import styles from "./JumpChatStack.module.css";

// \JumpChatStack{一つ目 ::: 二つ目} のように書く、ぴょんぴょん跳ねる吹き出しの積み重ね
export const JumpChatStack = ({ text }: ContentComponentProps) => {
  const items = text
    .split(":::")
    .map((item) => item.trim())
    .filter((item) => item !== "");

  return (
    <div className={styles.stack}>
      {items.map((item, index) => (
        <div
          key={index}
          className={styles.bubble}
          // 少しずつずらして、順番に跳ねるようにする
          style={{ animationDelay: `${index * 0.25}s` }}
        >
          <InlineText text={item} />
        </div>
      ))}
    </div>
  );
};
