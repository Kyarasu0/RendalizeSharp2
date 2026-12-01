import type { TitleProps } from "../../../../Core/ComponentTypes";
import styles from "./NormalTitle.module.css";

// ページの題名(左に色の線がつく)
export const NormalTitle = ({ children }: TitleProps) => (
  <h2 className={styles.title}>{children}</h2>
);
