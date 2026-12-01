import type { Palette } from "../Types";
import { createPaletteRegistry } from "./createPaletteRegistry";

const markdownFiles = import.meta.glob<string>("../../Workspace/Theme/FontSizePalettes/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const moduleFiles = import.meta.glob<{ palette: Palette }>(
  "../../Workspace/Theme/FontSizePalettes/*.ts",
  { eager: true },
);

export const FontSizePalettesRegistry = createPaletteRegistry(markdownFiles, moduleFiles);
