import { parseTables } from "../Markdown/parseTables";
import { FONT_FILES_SECTION, PaletteParseError } from "./parsePalette";

export interface FontFaceDefinition {
  family: string;
  file: string;
}

// フォントパレットの「## files」の表(フォント名 | ファイル)を読む
export const parseFontFaces = (markdown: string): FontFaceDefinition[] => {
  const { sections } = parseTables(markdown);

  return (sections[FONT_FILES_SECTION] ?? []).map((row) => {
    if (row.cells.length < 2 || row.cells[0] === "" || row.cells[1] === "") {
      throw new PaletteParseError(row.line, "フォント名とファイルの2列が必要です");
    }

    return { family: row.cells[0], file: row.cells[1] };
  });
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
