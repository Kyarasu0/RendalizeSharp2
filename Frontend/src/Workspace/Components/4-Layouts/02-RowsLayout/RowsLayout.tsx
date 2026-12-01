import type { CSSProperties } from "react";
import type { LayoutProps } from "../../../../Core/ComponentTypes";
import styles from "./RowsLayout.module.css";

// 領域を、上下に並べる
export const RowsLayout = ({ ratios, regions }: LayoutProps) => (
  <div className={styles.rows}>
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
