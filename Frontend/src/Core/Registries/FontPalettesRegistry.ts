import type { Palette } from "../Types";
import { parseFontFaces } from "../../Workspace/Functions/Palette/parseFontFaces";
import type { FontFaceDefinition } from "../../Workspace/Functions/Palette/parseFontFaces";
import { createPaletteRegistry, toRegistryName } from "./createPaletteRegistry";

const markdownFiles = import.meta.glob<string>("../../Workspace/Theme/FontPalettes/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const moduleFiles = import.meta.glob<{ palette: Palette }>(
  "../../Workspace/Theme/FontPalettes/*.ts",
  { eager: true },
);

const fontFileModules = import.meta.glob<string>("../../Workspace/Theme/FontPalettes/FontData/*", {
  query: "?url",
  import: "default",
  eager: true,
});

export const FontPalettesRegistry = createPaletteRegistry(markdownFiles, moduleFiles);

// フォントパレットごとの、使うフォントファイル(## files の表)
export const FontFacesRegistry: Record<string, FontFaceDefinition[]> = Object.fromEntries(
  Object.entries(markdownFiles).map(([path, markdown]) => [toRegistryName(path), parseFontFaces(markdown)]),
);

// 組み込みのフォントファイルの名前 → URL
export const FontFileUrlsRegistry: Record<string, string> = Object.fromEntries(
  Object.entries(fontFileModules).map(([path, url]) => [path.split("/").pop() ?? path, url]),
);
