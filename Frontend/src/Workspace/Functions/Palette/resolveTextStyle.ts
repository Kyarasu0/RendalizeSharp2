import type { CSSProperties } from "react";
import type { Palette, Props } from "../../../Core/Types";
import { resolveColor } from "./resolveColor";
import { resolvePaletteValue } from "./resolvePaletteValue";

export interface PaletteSet {
  colorPalette: Palette;
  fontPalette: Palette;
  fontSizePalette: Palette;
}

export const ALIGNMENTS = ["left", "center", "right"] as const;

export interface TextStyleOptions {
  // color を、文字の色として使うか(マーカーやアイコンのように、別の使い道があるときは false)
  isTextColor?: boolean;
}

// 部品の引数(color、font、fontSize、align)を、CSS にする。値は、パレットの名前(パレットにないものは、そのまま使う)
export const resolveTextStyle = (
  props: Props,
  palettes: PaletteSet,
  { isTextColor = true }: TextStyleOptions = {},
): CSSProperties => {
  const style: CSSProperties = {};

  if (isTextColor && props.color) style.color = resolveColor(props.color, palettes.colorPalette);
  if (props.font) style.fontFamily = resolvePaletteValue(props.font, "font", palettes.fontPalette);
  if (props.fontSize) {
    style.fontSize = resolvePaletteValue(props.fontSize, "font-size", palettes.fontSizePalette);
  }

  const align = props.align as (typeof ALIGNMENTS)[number] | undefined;
  if (align && ALIGNMENTS.includes(align)) style.textAlign = align;

  return style;
};
