import { useMemo } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ThemeContext } from "../../../Core/Contexts/ThemeContext";
import { useOptionalZip } from "../../../Core/Contexts/ZipContext";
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
import { findAssetUrl } from "../../Functions/Zip/assets";
import { COLOR_VARIABLE_PREFIX } from "../../Functions/Palette/resolveColor";
import { toCssVariables } from "../../Functions/Palette/toCssVariables";
import styles from "./ThemeProvider.module.css";

interface Props {
  setting: Setting;
  // true のとき、Setting の altColorPalette(明暗の切り替え先)の色を使う
  isAltPalette?: boolean;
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

export const ThemeProvider = ({ setting, isAltPalette = false, children }: Props) => {
  // zip のパレットは、組み込みのパレットと同じ名前なら、zip のものを使う
  const zipBundle = useOptionalZip()?.bundle ?? null;

  const palettes = useMemo(
    () => ({
      color: { ...ColorPalettesRegistry, ...zipBundle?.colorPalettes },
      font: { ...FontPalettesRegistry, ...zipBundle?.fontPalettes },
      fontSize: { ...FontSizePalettesRegistry, ...zipBundle?.fontSizePalettes },
    }),
    [zipBundle],
  );

  const theme = useMemo<Theme>(
    () => ({
      setting,
      colorPalette: pickPalette(
        palettes.color,
        isAltPalette && setting.theme.altColorPalette ? setting.theme.altColorPalette : setting.theme.colorPalette,
        "colorPalette",
      ),
      fontPalette: pickPalette(palettes.font, setting.theme.fontPalette, "fontPalette"),
      fontSizePalette: pickPalette(palettes.fontSize, setting.theme.fontSizePalette, "fontSizePalette"),
    }),
    [setting, palettes, isAltPalette],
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
      setting.theme.fontPalette in palettes.font ? setting.theme.fontPalette : FALLBACK_PALETTE_NAME;
    const faces = zipBundle?.fontFaces[fontPaletteName] ?? FontFacesRegistry[fontPaletteName] ?? [];

    // フォントファイルは、zip の中を先に探して、なければ組み込みのものを使う
    return toFontFaceCss(
      faces,
      (file) =>
        (zipBundle ? findAssetUrl(zipBundle.assetUrls, file) : undefined) ?? FontFileUrlsRegistry[file],
    );
  }, [setting, palettes, zipBundle]);

  return (
    <ThemeContext.Provider value={theme}>
      {fontFaceCss !== "" && <style>{fontFaceCss}</style>}
      <div className={styles.theme} style={cssVariables} data-theme-root="">
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
