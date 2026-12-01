import type { Palette } from "../../../Core/Types";

// 色パレットの CSS 変数の名前につける、先頭の文字
export const COLOR_VARIABLE_PREFIX = "color";

// 色の名前(red)なら、パレットの CSS 変数にする。#FF0000 などは、そのまま使う
export const resolveColor = (value: string, colorPalette: Palette): string =>
  value in colorPalette ? `var(--${COLOR_VARIABLE_PREFIX}-${value})` : value;
