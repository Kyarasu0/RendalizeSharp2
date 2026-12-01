import type { CSSProperties } from "react";
import type { TitleProps } from "../../../../Core/ComponentTypes";
import styles from "./NormalTitle.module.css";

// ページの題名(文字の下に黄色のマーカーが引かれる)。大きさは、Setting の titleSize(文字サイズパレットの名前)で決まる
export const NormalTitle = ({ children, size }: TitleProps) => (
  <h2 className={styles.title} style={size ? ({ "--title-size": size } as CSSProperties) : undefined}>
    {children}
  </h2>
);
