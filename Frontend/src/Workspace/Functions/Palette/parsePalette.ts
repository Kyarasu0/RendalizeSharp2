import type { Palette } from "../../../Core/Types";
import { splitEntry } from "../Markdown/parseEntries";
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

// md の「名前 | 値」の表と、「名前: 値」の行を、パレットにする
export const parsePalette = (markdown: string): Palette => {
  const { sections, entries } = parseTables(markdown);
  const palette: Palette = {};

  // 使うフォントファイルの表(files)は、パレットの値ではないので、読み飛ばす
  const paletteRows = Object.entries(sections)
    .filter(([sectionName]) => sectionName !== FONT_FILES_SECTION)
    .flatMap(([, rows]) => rows);

  const nameValues = [
    ...paletteRows.map((row) => {
      if (row.cells.length < 2) {
        throw new PaletteParseError(row.line, "名前と値の2列が必要です");
      }

      return { name: row.cells[0], value: row.cells[1], line: row.line };
    }),
    ...Object.entries(entries)
      .filter(([sectionName]) => sectionName !== FONT_FILES_SECTION)
      .flatMap(([, lines]) => lines)
      .map((entry) => {
        const parsed = splitEntry(entry.text);
        if (!parsed) throw new PaletteParseError(entry.line, "「名前: 値」の形で書いてください");

        return { name: parsed.key, value: parsed.value, line: entry.line };
      }),
  ];

  for (const { name, value, line } of nameValues) {
    if (!PALETTE_NAME.test(name)) {
      throw new PaletteParseError(line, `名前「${name}」は、英字で始まる英数字とハイフンで書いてください`);
    }

    palette[name] = value;
  }

  return palette;
};
