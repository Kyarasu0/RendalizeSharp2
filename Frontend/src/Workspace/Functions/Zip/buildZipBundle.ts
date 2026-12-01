import type { ContentComponent } from "../../../Core/ComponentTypes";
import type { Palette, Setting } from "../../../Core/Types";
import { parseFontFaces } from "../Palette/parseFontFaces";
import type { FontFaceDefinition } from "../Palette/parseFontFaces";
import { parsePalette } from "../Palette/parsePalette";
import { parseSetting } from "../Setting/parseSetting";
import { guessMimeType, pickMainMarkdown } from "./assets";
import type { ZipContents } from "./classifyZip";
import type { ZipFiles } from "./readZip";
import { compileComponents } from "./compileComponents";
import type { ModuleHost } from "./compileComponents";

export interface ZipBundle {
  fileName: string;
  markdowns: Record<string, string>;
  mainMarkdown: string | null;
  settings: Record<string, Setting>;
  colorPalettes: Record<string, Palette>;
  fontPalettes: Record<string, Palette>;
  fontSizePalettes: Record<string, Palette>;
  fontFaces: Record<string, FontFaceDefinition[]>;
  // ファイルの path → blob: URL
  assetUrls: Record<string, string>;
  components: Record<string, ContentComponent>;
  css: string;
  // 編集に使う、もとの文字(Setting の名前 → md、コードの path → 本文)
  settingSources: Record<string, string>;
  codeSources: Record<string, string>;
  // 展開した、すべてのファイル
  sourceFiles: ZipFiles;
  // 読み込めなかったものの、理由(読み込めたものは、そのまま使う)
  errors: string[];
  // zip にコードが入っているか
  hasCode: boolean;
}

export interface BuildOptions {
  createUrl: (bytes: Uint8Array, mimeType: string) => string;
  moduleHost: ModuleHost;
  // false のときは、zip のコードを動かさない(確認が済んでいないとき)
  shouldRunCode: boolean;
}

const toMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

// 名前 → md を、1つずつ読む(書き間違えたものだけを、エラーにして、ほかは使う)
const parseEach = <T>(
  texts: Record<string, string>,
  label: string,
  parse: (text: string) => T,
  errors: string[],
): Record<string, T> => {
  const parsed: Record<string, T> = {};

  for (const [name, text] of Object.entries(texts)) {
    try {
      parsed[name] = parse(text);
    } catch (error) {
      errors.push(`${label}「${name}」: ${toMessage(error)}`);
    }
  }

  return parsed;
};

// zip の中身から、表示に使うものをまとめる
export const buildZipBundle = async (
  fileName: string,
  contents: ZipContents,
  options: BuildOptions,
): Promise<ZipBundle> => {
  const errors: string[] = [];
  const hasCode = Object.keys(contents.codeFiles).length > 0;

  const assetUrls = Object.fromEntries(
    Object.entries(contents.assets).map(([path, bytes]) => [
      path,
      options.createUrl(bytes, guessMimeType(path)),
    ]),
  );

  const compiled =
    hasCode && options.shouldRunCode
      ? await compileComponents(contents.codeFiles, contents.styleFiles, options.moduleHost)
      : { components: {}, css: "", errors: [] };

  return {
    fileName,
    markdowns: contents.markdowns,
    mainMarkdown: pickMainMarkdown(contents.markdowns),
    settings: parseEach(contents.settings, "Setting", parseSetting, errors),
    colorPalettes: parseEach(contents.colorPalettes, "色パレット", parsePalette, errors),
    fontPalettes: parseEach(contents.fontPalettes, "フォントパレット", parsePalette, errors),
    fontSizePalettes: parseEach(contents.fontSizePalettes, "文字サイズパレット", parsePalette, errors),
    fontFaces: parseEach(contents.fontPalettes, "フォントパレット", parseFontFaces, []),
    assetUrls,
    components: compiled.components,
    css: compiled.css,
    settingSources: contents.settings,
    codeSources: contents.codeFiles,
    sourceFiles: contents.sourceFiles,
    errors: [...errors, ...compiled.errors],
    hasCode,
  };
};
