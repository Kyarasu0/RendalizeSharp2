import { useMemo } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ThemeContext } from "../../../Core/Contexts/ThemeContext";
import type { Theme } from "../../../Core/Contexts/ThemeContext";
import { ColorPalettesRegistry } from "../../../Core/Registries/ColorPalettesRegistry";
import {
  FontFacesRegistry,
  FontFileUrlsRegistry,
  FontPalettesRegistry,
} from "../../../Core/Registries/FontPalettesRegistry";
import { FontSizePalettesRegistry } from "../../../Core/Registries/FontSizePalettesRegistry";
import type { Palette, Setting } from "../../../Core/Types";
import { toFontFaceCss } from "../../Functions/Palette/parseFontFaces";
import { COLOR_VARIABLE_PREFIX } from "../../Functions/Palette/resolveColor";
import { toCssVariables } from "../../Functions/Palette/toCssVariables";
import styles from "./ThemeProvider.module.css";

interface Props {
  setting: Setting;
  children: ReactNode;
}

const FALLBACK_PALETTE_NAME = "Standard";

// Setting で選んだパレットを探す。見つからなければ、Standard を使う
const pickPalette = (
  registry: Record<string, Palette>,
  name: string | undefined,
  label: string,
): Palette => {
  if (name && registry[name]) return registry[name];

  console.warn(`${label}「${name ?? "(未指定)"}」が見つかりません。${FALLBACK_PALETTE_NAME} を使います`);
  return registry[FALLBACK_PALETTE_NAME] ?? {};
};

export const ThemeProvider = ({ setting, children }: Props) => {
  const theme = useMemo<Theme>(
    () => ({
      setting,
      colorPalette: pickPalette(ColorPalettesRegistry, setting.theme.colorPalette, "colorPalette"),
      fontPalette: pickPalette(FontPalettesRegistry, setting.theme.fontPalette, "fontPalette"),
      fontSizePalette: pickPalette(
        FontSizePalettesRegistry,
        setting.theme.fontSizePalette,
        "fontSizePalette",
      ),
    }),
    [setting],
  );

  // パレットを、CSS 変数にして、部品へ渡す
  const cssVariables = useMemo(
    () =>
      ({
        ...toCssVariables(COLOR_VARIABLE_PREFIX, theme.colorPalette),
        ...toCssVariables("font", theme.fontPalette),
        ...toCssVariables("font-size", theme.fontSizePalette),
      }) as CSSProperties,
    [theme],
  );

  // 選んだフォントパレットの、フォントファイルを読み込む(@font-face)
  const fontFaceCss = useMemo(() => {
    const fontPaletteName =
      setting.theme.fontPalette in FontPalettesRegistry
        ? setting.theme.fontPalette
        : FALLBACK_PALETTE_NAME;

    return toFontFaceCss(
      FontFacesRegistry[fontPaletteName] ?? [],
      (file) => FontFileUrlsRegistry[file],
    );
  }, [setting]);

  return (
    <ThemeContext.Provider value={theme}>
      {fontFaceCss !== "" && <style>{fontFaceCss}</style>}
      <div className={styles.theme} style={cssVariables}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
