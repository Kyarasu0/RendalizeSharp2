import type { Palette } from "../../../Core/Types";

// パレットを、CSS 変数の一覧にする(color の red → --color-red)
export const toCssVariables = (prefix: string, palette: Palette): Record<string, string> =>
  Object.fromEntries(Object.entries(palette).map(([name, value]) => [`--${prefix}-${name}`, value]));
