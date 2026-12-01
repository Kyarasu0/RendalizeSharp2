import { strFromU8 } from "fflate";
import type { ZipFiles } from "./readZip";

export interface ZipContents {
  // 表示する md(path → 本文)
  markdowns: Record<string, string>;
  // 名前 → md(先頭の見出しで、種類を見分ける)
  settings: Record<string, string>;
  colorPalettes: Record<string, string>;
  fontPalettes: Record<string, string>;
  fontSizePalettes: Record<string, string>;
  // コンポーネントのコード(path → 本文)
  codeFiles: Record<string, string>;
  // 部品が読み込む CSS(path → 本文)
  styleFiles: Record<string, string>;
  // 画像、フォント、音、JSON など(path → 中身)
  assets: ZipFiles;
  // 展開した、すべてのファイル(編集して、zip に戻すときに使う)
  sourceFiles: ZipFiles;
}

const CODE_EXTENSIONS = [".tsx", ".ts", ".jsx", ".js"];
const KIND_HEADING = /^#\s+(Setting|ColorPalette|FontPalette|FontSizePalette)\s*:\s*(.+?)\s*$/;

type MarkdownKind = "Setting" | "ColorPalette" | "FontPalette" | "FontSizePalette" | "Markdown";

const extensionOf = (path: string): string => {
  const dotIndex = path.lastIndexOf(".");
  return dotIndex < 0 ? "" : path.slice(dotIndex).toLowerCase();
};

const baseNameOf = (path: string): string =>
  (path.split("/").pop() ?? path).replace(/\.[^.]+$/, "");

// md の先頭の見出し(# Setting: 名前 など)から、種類と名前を読む
const detectMarkdownKind = (path: string, text: string): { kind: MarkdownKind; name: string } => {
  const firstLine = text.split("\n").find((line) => line.trim() !== "") ?? "";
  const match = firstLine.trim().match(KIND_HEADING);

  if (!match) return { kind: "Markdown", name: path };

  return { kind: match[1] as MarkdownKind, name: match[2] || baseNameOf(path) };
};

// zip の中身を、種類ごとに分ける
export const classifyZip = (files: ZipFiles): ZipContents => {
  const contents: ZipContents = {
    markdowns: {},
    settings: {},
    colorPalettes: {},
    fontPalettes: {},
    fontSizePalettes: {},
    codeFiles: {},
    styleFiles: {},
    assets: {},
    sourceFiles: files,
  };

  for (const [path, data] of Object.entries(files)) {
    const extension = extensionOf(path);

    if (extension === ".md") {
      const text = strFromU8(data);
      const { kind, name } = detectMarkdownKind(path, text);

      if (kind === "Markdown") contents.markdowns[path] = text;
      if (kind === "Setting") contents.settings[name] = text;
      if (kind === "ColorPalette") contents.colorPalettes[name] = text;
      if (kind === "FontPalette") contents.fontPalettes[name] = text;
      if (kind === "FontSizePalette") contents.fontSizePalettes[name] = text;
    } else if (CODE_EXTENSIONS.includes(extension)) {
      contents.codeFiles[path] = strFromU8(data);
    } else if (extension === ".css") {
      contents.styleFiles[path] = strFromU8(data);
    } else {
      contents.assets[path] = data;
    }
  }

  return contents;
};
