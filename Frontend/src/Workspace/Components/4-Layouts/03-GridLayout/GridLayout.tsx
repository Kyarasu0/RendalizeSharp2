import type { CSSProperties } from "react";
import type { LayoutProps } from "../../../../Core/ComponentTypes";
import styles from "./GridLayout.module.css";

const DEFAULT_COLUMN_COUNT = 2;

// 領域を、格子(行と列)に並べる。\Layout(grid, 3) で、3列にして、領域を左上から順に並べる
export const GridLayout = ({ args, regions }: LayoutProps) => {
  const requestedCount = Math.floor(Number(args[0]));
  const columnCount = requestedCount >= 1 ? requestedCount : DEFAULT_COLUMN_COUNT;

  return (
    <div className={styles.grid} style={{ "--column-count": columnCount } as CSSProperties}>
      {regions.map((region, index) => (
        <div key={index} className={styles.region}>
          {region}
        </div>
      ))}
    </div>
  );
};
