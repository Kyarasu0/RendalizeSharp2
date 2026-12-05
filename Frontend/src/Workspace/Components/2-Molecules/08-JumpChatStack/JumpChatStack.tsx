import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { InlineText } from "../../1-Atoms/06-InlineText/InlineText";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./JumpChatStack.module.css";

// \JumpChatStack{一つ目 ::: 二つ目} のように書く、ぴょんぴょん跳ねる吹き出しの積み重ね
export const JumpChatStack = ({ props, text }: ContentComponentProps) => {
  const textStyle = useTextStyle(props);
  const items = text
    .split(":::")
    .map((item) => item.trim())
    .filter((item) => item !== "");

  return (
    <div className={styles.stack} style={textStyle}>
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
