import { createContext, useContext } from "react";
import type { Palette, Setting } from "../Types";

// Setting で選んだ、パレットなどの組み合わせ
export interface Theme {
  setting: Setting;
  colorPalette: Palette;
  fontPalette: Palette;
  fontSizePalette: Palette;
}

export const ThemeContext = createContext<Theme | null>(null);

export const useTheme = (): Theme => {
  const theme = useContext(ThemeContext);

  if (!theme) {
    throw new Error("ThemeProvider の中で使ってください");
  }

  return theme;
};
