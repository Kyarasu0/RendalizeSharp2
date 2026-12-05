import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./Table.module.css";

const SEPARATOR_CELL = /^:?-+:?$/;

type CellAlign = "left" | "center" | "right" | undefined;

const toAlign = (text: string): CellAlign => {
  const isLeft = text.startsWith(":");
  const isRight = text.endsWith(":");

  if (isLeft && isRight) return "center";
  if (isRight) return "right";
  return isLeft ? "left" : undefined;
};

// 表(md の表と同じ書き方。Setting の line に「|: Table(group)」と書くと、「|」で始まる行が表になる)
//   | 見出し1 | 見出し2 |
//   |---|---:|        ← 2行目が「---」なら、1行目は見出し。「:---」左、「:---:」中央、「---:」右
//   | 1行目 | 10 |
// セルの中の改行は、<br>。color、font、fontSize、align も受け取る
export const Table = ({ props, rows }: ContentComponentProps) => {
  const textStyle = useTextStyle(props);
  const allRows = rows ?? [];

  const hasHead = allRows.length >= 2 && allRows[1].texts.every((text) => SEPARATOR_CELL.test(text));
  const aligns = hasHead ? allRows[1].texts.map(toAlign) : [];
  const head = hasHead ? allRows[0] : null;
  const body = allRows.slice(hasHead ? 2 : 0);

  const cellStyle = (index: number): CSSProperties | undefined => {
    const align = aligns[index];
    return align ? { textAlign: align } : undefined;
  };

  return (
    <table className={styles.table} style={textStyle}>
      {head && (
        <thead>
          <tr>
            {head.cells.map((cell, index) => (
              <th key={index} style={cellStyle(index)}>
                {cell}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {body.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.cells.map((cell, index) => (
              <td key={index} style={cellStyle(index)}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
