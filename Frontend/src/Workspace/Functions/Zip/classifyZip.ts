import { strFromU8 } from "fflate";
import type { ZipFiles } from "./readZip";

export interface ZipContents {
  // 表示する md(path → 本文)
  markdowns: Record<string, string>;
  // 名前 → md(入っているフォルダで、種類を見分ける。名前はファイル名)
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
// md を置くフォルダの名前 → 種類(本体の Workspace/Settings、Theme/ColorPalettes などと同じ名前)
const KIND_FOLDERS: Record<string, MarkdownKind> = {
  settings: "Setting",
  colorpalettes: "ColorPalette",
  fontpalettes: "FontPalette",
  fontsizepalettes: "FontSizePalette",
};

type MarkdownKind =
  "Setting" | "ColorPalette" | "FontPalette" | "FontSizePalette" | "Markdown";

const extensionOf = (path: string): string => {
  const dotIndex = path.lastIndexOf(".");
  return dotIndex < 0 ? "" : path.slice(dotIndex).toLowerCase();
};

const baseNameOf = (path: string): string =>
  (path.split("/").pop() ?? path).replace(/\.[^.]+$/, "");

// md の種類は、入っているフォルダで決める(中身の見出しは見ない)。名前は、ファイル名
//   Settings/Mine.md → Setting「Mine」、Theme/ColorPalettes/Mine.md → 色パレット「Mine」
//   どのフォルダでもない md(Markdowns/ やいちばん上)は、表示する md
const detectMarkdownKind = (
  path: string,
): { kind: MarkdownKind; name: string } => {
  const folders = path.split("/").slice(0, -1);

  for (const folder of [...folders].reverse()) {
    const kind = KIND_FOLDERS[folder.toLowerCase()];
    if (kind) return { kind, name: baseNameOf(path) };
  }

  return { kind: "Markdown", name: path };
};

// 表示する md(Markdowns/ やいちばん上の md。Setting やパレットの md は、含まない)かどうか
export const isDisplayMarkdown = (path: string): boolean =>
  extensionOf(path) === ".md" && detectMarkdownKind(path).kind === "Markdown";

// Settings/ の中の md なら、その Setting の名前(そうでなければ null)
export const settingNameOfPath = (path: string): string | null => {
  const { kind, name } = detectMarkdownKind(path);
  return extensionOf(path) === ".md" && kind === "Setting" ? name : null;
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
    // 「Name/」は、空のフォルダの印(ファイルではない)
    if (path.endsWith("/")) continue;

    const extension = extensionOf(path);

    if (extension === ".md") {
      const text = strFromU8(data);
      const { kind, name } = detectMarkdownKind(path);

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
