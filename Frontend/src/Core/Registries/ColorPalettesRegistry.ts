import type { Palette } from "../Types";
import { createPaletteRegistry } from "./createPaletteRegistry";

const markdownFiles = import.meta.glob<string>("../../Workspace/Theme/ColorPalettes/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const moduleFiles = import.meta.glob<{ palette: Palette }>(
  "../../Workspace/Theme/ColorPalettes/*.ts",
  { eager: true },
);

export const ColorPalettesRegistry = createPaletteRegistry(markdownFiles, moduleFiles);
