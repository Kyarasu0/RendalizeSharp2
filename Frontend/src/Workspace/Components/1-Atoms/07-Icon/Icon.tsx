import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { renderIcon } from "../../../Functions/Icon/renderIcon";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./Icon.module.css";

// :Rocket: のように書く、文中のアイコン(ない名前は、書いた文字のまま出す)。color(アイコンの色)と fontSize(大きさ)を受け取る
export const Icon = ({ props, text }: ContentComponentProps) => {
  const { color, fontSize } = useTextStyle(props);
  const icon = renderIcon(text, styles.icon);

  if (!icon) return <>{`:${text}:`}</>;

  return <span style={{ color, fontSize }}>{icon}</span>;
};
