import type { Palette } from "../../../Core/Types";

// パレットにある名前なら、CSS 変数にする。ないもの(#FF0000、1.2rem など)は、そのまま使う
export const resolvePaletteValue = (value: string, prefix: string, palette: Palette): string =>
  value in palette ? `var(--${prefix}-${value})` : value;
