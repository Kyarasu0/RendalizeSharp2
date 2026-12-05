import { createElement } from "react";
import type { ReactNode } from "react";
import type { Props } from "../../../../Core/Types";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import { LIST_TAGS } from "../../../Functions/Pipelines/htmlTags";
import styles from "./HtmlTag.module.css";

interface HtmlTagProps {
  tag: string;
  props: Props;
  children: ReactNode;
  // 行頭型の記号でまとめた、複数の行(ul、ol のとき li にする)
  items: ReactNode[] | null;
}

// 記号の対応先に、HTML のタグ(h1 など)を書いたときの描画。color、font、fontSize、align を受け取る
export const HtmlTag = ({ tag, props, children, items }: HtmlTagProps) => {
  const style = useTextStyle(props);
  const listItems =
    items && LIST_TAGS.has(tag) ? items.map((item, index) => createElement("li", { key: index }, item)) : items;

  return createElement(tag, { className: styles.tag, style }, listItems ?? children);
};
