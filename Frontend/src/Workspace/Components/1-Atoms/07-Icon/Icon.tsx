import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { renderIcon } from "../../../Functions/Icon/renderIcon";
import styles from "./Icon.module.css";

// :Rocket: のように書く、文中のアイコン(ない名前は、書いた文字のまま出す)
export const Icon = ({ text }: ContentComponentProps) =>
  renderIcon(text, styles.icon) ?? <>{`:${text}:`}</>;
