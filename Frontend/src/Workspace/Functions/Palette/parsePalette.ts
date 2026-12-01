import type { Palette } from "../../../Core/Types";
import { parseTables } from "../Markdown/parseTables";

// フォントパレットの md で、使うフォントファイルを書く見出し(parseFontFaces が読む)
export const FONT_FILES_SECTION = "files";

const PALETTE_NAME = /^[A-Za-z][\w-]*$/;

export class PaletteParseError extends Error {
  readonly line: number;

  constructor(line: number, message: string) {
    super(`パレットの ${line} 行目: ${message}`);
    this.name = "PaletteParseError";
    this.line = line;
  }
}

// md の「名前 | 値」の表を、パレットにする
export const parsePalette = (markdown: string): Palette => {
  const { sections } = parseTables(markdown);
  const palette: Palette = {};

  // 使うフォントファイルの表(files)は、パレットの値ではないので、読み飛ばす
  const paletteRows = Object.entries(sections)
    .filter(([sectionName]) => sectionName !== FONT_FILES_SECTION)
    .flatMap(([, rows]) => rows);

  for (const row of paletteRows) {
    if (row.cells.length < 2) {
      throw new PaletteParseError(row.line, "名前と値の2列が必要です");
    }

    const [name, value] = row.cells;

    if (!PALETTE_NAME.test(name)) {
      throw new PaletteParseError(row.line, `名前「${name}」は、英字で始まる英数字とハイフンで書いてください`);
    }

    palette[name] = value;
  }

  return palette;
};
