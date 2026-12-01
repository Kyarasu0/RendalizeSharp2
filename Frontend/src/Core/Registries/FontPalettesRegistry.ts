import type { Palette } from "../Types";
import { createPaletteRegistry } from "./createPaletteRegistry";

const markdownFiles = import.meta.glob<string>("../../Workspace/Theme/FontPalettes/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const moduleFiles = import.meta.glob<{ palette: Palette }>(
  "../../Workspace/Theme/FontPalettes/*.ts",
  { eager: true },
);

export const FontPalettesRegistry = createPaletteRegistry(markdownFiles, moduleFiles);
