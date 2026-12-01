import type { Palette } from "../Types";
import { parsePalette } from "../../Workspace/Functions/Palette/parsePalette";

// パスから、拡張子を除いたファイル名を取り出す
export const toRegistryName = (path: string): string =>
  (path.split("/").pop() ?? path).replace(/\.[^.]+$/, "");

// md(表)と ts(palette を export する)のパレットを、名前から引ける一覧にする
export const createPaletteRegistry = (
  markdownFiles: Record<string, string>,
  moduleFiles: Record<string, { palette: Palette }>,
): Record<string, Palette> => {
  const registry: Record<string, Palette> = {};

  for (const [path, markdown] of Object.entries(markdownFiles)) {
    registry[toRegistryName(path)] = parsePalette(markdown);
  }

  for (const [path, module] of Object.entries(moduleFiles)) {
    registry[toRegistryName(path)] = module.palette;
  }

  return registry;
};
