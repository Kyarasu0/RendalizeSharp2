import { splitEntry } from "../Markdown/parseEntries";
import { parseTables } from "../Markdown/parseTables";
import { FONT_FILES_SECTION, PaletteParseError } from "./parsePalette";

export interface FontFaceDefinition {
  family: string;
  file: string;
}

// フォントパレットの「## files」の表(フォント名 | ファイル)と、「フォント名: ファイル」の行を読む
export const parseFontFaces = (markdown: string): FontFaceDefinition[] => {
  const { sections, entries } = parseTables(markdown);

  const fromTable = (sections[FONT_FILES_SECTION] ?? []).map((row) => {
    if (row.cells.length < 2 || row.cells[0] === "" || row.cells[1] === "") {
      throw new PaletteParseError(row.line, "フォント名とファイルの2列が必要です");
    }

    return { family: row.cells[0], file: row.cells[1] };
  });

  const fromEntries = (entries[FONT_FILES_SECTION] ?? []).map((entry) => {
    const parsed = splitEntry(entry.text);
    if (!parsed || parsed.value === "") {
      throw new PaletteParseError(entry.line, "「フォント名: ファイル」の形で書いてください");
    }

    return { family: parsed.key, file: parsed.value };
  });

  return [...fromTable, ...fromEntries];
};

// CSS の文字列の中に入れても、壊れないようにする
const toSafeCssString = (value: string): string => value.replace(/["\\\n\r{}]/g, "");

// @font-face の CSS を作る(ファイルの場所が分からないフォントは、読み飛ばす)
export const toFontFaceCss = (
  faces: FontFaceDefinition[],
  resolveUrl: (file: string) => string | undefined,
): string =>
  faces
    .flatMap((face) => {
      const url = resolveUrl(face.file);
      if (!url) return [];

      return [
        `@font-face { font-family: "${toSafeCssString(face.family)}"; src: url("${toSafeCssString(url)}"); font-display: swap; }`,
      ];
    })
    .join("\n");
