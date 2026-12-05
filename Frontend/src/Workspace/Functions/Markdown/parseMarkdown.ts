import type { Page, PageLayout, ParsedMarkdown, Props, Region } from "../../../Core/Types";
import { parseArguments } from "./parseArguments";

const PAGE_SEPARATOR = "===";
const REGION_SEPARATOR = "---";
const CODE_FENCE = "```";

const META_LINE = /^[A-Za-z][\w-]*:\s*\S/;
// ページの Title は「# 題名」(# は Title だけ。見出しは ## から)
const TITLE_LINE = /^#\s+(.+)$/;
const LAYOUT_LINE = /^\\Layout\((.*)\)\s*$/;
const PAGE_LINE = /^\\Page\((.*)\)\s*$/;
// Card の名前は「〜Card」だけ(それ以外の \部品名 の行は、本文として扱う)
const CARD_LINE = /^\\([A-Z][A-Za-z0-9]*Card)(?:\((.*)\))?\s*$/;

// コードブロックの外にある区切り行で、行を分ける
const splitBySeparator = (lines: string[], separator: string): string[][] => {
  const chunks: string[][] = [[]];
  let isInCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith(CODE_FENCE)) isInCodeBlock = !isInCodeBlock;

    if (!isInCodeBlock && line.trim() === separator) {
      chunks.push([]);
      continue;
    }

    chunks[chunks.length - 1].push(line);
  }

  return chunks;
};

// 先頭の「key: value」の並びを、meta として取り出す
const extractMeta = (
  lines: string[],
): { meta: Record<string, string>; bodyLines: string[] } => {
  const separatorIndex = lines.findIndex((line) => line.trim() === PAGE_SEPARATOR);
  if (separatorIndex <= 0) return { meta: {}, bodyLines: lines };

  const headLines = lines.slice(0, separatorIndex).filter((line) => line.trim() !== "");
  const isMeta = headLines.length > 0 && headLines.every((line) => META_LINE.test(line));
  if (!isMeta) return { meta: {}, bodyLines: lines };

  const meta: Record<string, string> = {};
  for (const line of headLines) {
    const colonIndex = line.indexOf(":");
    meta[line.slice(0, colonIndex).trim()] = line.slice(colonIndex + 1).trim();
  }

  return { meta, bodyLines: lines.slice(separatorIndex + 1) };
};

// 領域の先頭にある \カード名(引数) を取り出す
const parseRegion = (lines: string[]): Region => {
  const firstIndex = lines.findIndex((line) => line.trim() !== "");
  const cardMatch = firstIndex >= 0 ? lines[firstIndex].trim().match(CARD_LINE) : null;

  if (!cardMatch) {
    return { cardName: null, cardProps: {}, content: lines.join("\n").trim() };
  }

  const contentLines = lines.filter((_, index) => index !== firstIndex);

  return {
    cardName: cardMatch[1],
    cardProps: parseArguments(cardMatch[2] ?? "").named,
    content: contentLines.join("\n").trim(),
  };
};

const parseLayout = (argumentsText: string): PageLayout | null => {
  const { positional, named } = parseArguments(argumentsText);
  if (positional.length === 0) return null;

  return { name: positional[0], ratios: positional.slice(1), options: named };
};

const parsePage = (lines: string[]): Page => {
  let title: string | null = null;
  let layout: PageLayout | null = null;
  let options: Props = {};
  const restLines: string[] = [];
  let isInCodeBlock = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // コードブロックの中に書いた # や \Layout は、ページの設定として読まない
    if (trimmed.startsWith(CODE_FENCE)) isInCodeBlock = !isInCodeBlock;
    if (isInCodeBlock || trimmed.startsWith(CODE_FENCE)) {
      restLines.push(line);
      continue;
    }

    const titleMatch = trimmed.match(TITLE_LINE);
    const layoutMatch = trimmed.match(LAYOUT_LINE);
    const pageMatch = trimmed.match(PAGE_LINE);

    if (title === null && titleMatch) {
      title = titleMatch[1].trim();
    } else if (layout === null && layoutMatch) {
      layout = parseLayout(layoutMatch[1]);
    } else if (pageMatch) {
      options = { ...options, ...parseArguments(pageMatch[1]).named };
    } else {
      restLines.push(line);
    }
  }

  const regions = splitBySeparator(restLines, REGION_SEPARATOR).map(parseRegion);

  return { title, layout, options, regions };
};

// md を、meta とページに分ける
export const parseMarkdown = (raw: string): ParsedMarkdown => {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const { meta, bodyLines } = extractMeta(lines);

  const pages = splitBySeparator(bodyLines, PAGE_SEPARATOR)
    .filter((pageLines) => pageLines.some((line) => line.trim() !== ""))
    .map(parsePage);

  return { meta, pages };
};
