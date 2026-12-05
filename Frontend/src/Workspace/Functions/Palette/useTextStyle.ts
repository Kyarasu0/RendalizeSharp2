import type { CSSProperties } from "react";
import { useTheme } from "../../../Core/Contexts/ThemeContext";
import type { Props } from "../../../Core/Types";
import { resolveTextStyle } from "./resolveTextStyle";
import type { TextStyleOptions } from "./resolveTextStyle";

// 部品の引数(color、font、fontSize、align)を、いまのパレットで CSS にする
export const useTextStyle = (props: Props, options?: TextStyleOptions): CSSProperties => {
  const { colorPalette, fontPalette, fontSizePalette } = useTheme();

  return resolveTextStyle(props, { colorPalette, fontPalette, fontSizePalette }, options);
};
