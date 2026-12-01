import type { CSSProperties } from "react";
import type { LayoutProps } from "../../../../Core/ComponentTypes";
import styles from "./ColumnsLayout.module.css";

// 領域を、左右に並べる
export const ColumnsLayout = ({ ratios, regions }: LayoutProps) => (
  <div className={styles.columns}>
    {regions.map((region, index) => (
      <div
        key={index}
        className={styles.region}
        style={{ "--region-size": `${ratios[index]}%` } as CSSProperties}
      >
        {region}
      </div>
    ))}
  </div>
);
