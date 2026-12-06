// エディタで、md の色分けと、ページごとのブロック表示に使う、行の読み取り。
// md を作る処理(parseMarkdown)とは別に、「見た目の目印」だけを、行ごとに拾う。

export type TokenType =
  | "heading" // # 見出し
  | "call" // \NormalCard、\Layout
  | "args" // (columns, 30%, 70%)
  | "brace" // { }
  | "listMarker" // - * + > | 1.
  | "wrap" // == !! << >> :Icon:
  | "code" // `コード` と、コードブロックの中
  | "escape" // \# のような、記号をそのまま出す書き方
  | "image" // ![](a.png)
  | "pipe" // 表の |
  | "metaKey"; // title: のような、先頭の設定

export interface Token {
  from: number;
  to: number;
  type: TokenType;
}

export type LineKind = "normal" | "pageBreak" | "regionBreak" | "fence";

export interface LineInfo {
  kind: LineKind;
  // この行が、何ページ目か(最初の === より前は 0。=== の行は、その行から始まるページ)
  page: number;
  tokens: Token[];
}

// Setting で意味を持たせた記号(行頭の記号と、挟む記号)。色をつける対象になる
export interface HighlightSyntax {
  lineMarkers: string[];
  wrapDelimiters: string[];
}

// Setting が読めないとき、または渡されないときに使う、標準の記号
const DEFAULT_SYNTAX: HighlightSyntax = {
  lineMarkers: ["-", "*", "+", ">", "|"],
  wrapDelimiters: ["==", "!!", "<<", ">>"],
};

export interface AnalyzeOptions {
  // === で、ページに区切るか(Setting では、使わない)
  shouldSplitPages: boolean;
  // 色をつける記号(なければ、標準の記号)
  syntax?: HighlightSyntax;
}

const PAGE_BREAK = /^===+\s*$/;
const REGION_BREAK = /^---+\s*$/;
const FENCE = /^\s*```/;
// Setting では、「```,```: CodeBlock(...)」のような、wrap の行を、コードブロックの始まりにしない(3つのバッククォートだけ、または言語名だけの行が、コードブロック)
const PLAIN_FENCE = /^\s*```[A-Za-z0-9_+-]*\s*$/;
const HEADING = /^(#{1,6})\s/;
const META_KEY = /^([A-Za-z][A-Za-z0-9_-]*)\s*:/;

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// 長い記号を先に当てる(「==」を「=」より先に)
const alternation = (symbols: string[]): string =>
  [...new Set(symbols)]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");

interface Patterns {
  listMarker: RegExp;
  inline: RegExp;
}

const patternCache = new Map<string, Patterns>();

// 記号の組み合わせごとに、正規表現を作る(同じ組み合わせは、作り直さない)
const patternsOf = (syntax: HighlightSyntax): Patterns => {
  const key = JSON.stringify(syntax);
  const cached = patternCache.get(key);
  if (cached) return cached;

  // 表の | は、後ろに空白がなくても(|---|---|)、記号として扱う。# は見出しで、別に読む
  const markers = syntax.lineMarkers.filter((marker) => marker !== "" && !marker.startsWith("#"));
  const delimiters = syntax.wrapDelimiters.filter((delimiter) => delimiter !== "" && delimiter !== ":");

  const patterns: Patterns = {
    listMarker: new RegExp(`^(\\s*)(${[...(markers.length > 0 ? [alternation(markers)] : []), "\\d+\\."].join("|")})(?:\\s|(?<=\\|))`),
    // 1つずつ、先頭から順に当てる(上にあるものが優先)
    inline: new RegExp(
      "(`[^`]*`)|(\\\\[^A-Za-z0-9\\s])|(\\\\[A-Za-z][A-Za-z0-9]*)(\\([^)]*\\))?|(!\\[[^\\]]*\\]\\([^)]*\\))|([{}])|(" +
        (delimiters.length > 0 ? alternation(delimiters) : "(?!)") +
        ")|(:[A-Za-z][A-Za-z0-9]*:)|(\\|)",
      "g",
    ),
  };

  patternCache.set(key, patterns);
  return patterns;
};

const scanInline = (line: string, inlinePattern: RegExp): Token[] => {
  const tokens: Token[] = [];

  for (const match of line.matchAll(inlinePattern)) {
    const from = match.index;
    const [whole, code, escape, callName, callArgs, image, brace, wrap, icon, pipe] = match;

    if (code) tokens.push({ from, to: from + whole.length, type: "code" });
    else if (escape) tokens.push({ from, to: from + whole.length, type: "escape" });
    else if (callName) {
      tokens.push({ from, to: from + callName.length, type: "call" });
      if (callArgs) tokens.push({ from: from + callName.length, to: from + whole.length, type: "args" });
    } else if (image) tokens.push({ from, to: from + whole.length, type: "image" });
    else if (brace) tokens.push({ from, to: from + 1, type: "brace" });
    else if (wrap || icon) tokens.push({ from, to: from + whole.length, type: "wrap" });
    else if (pipe) tokens.push({ from, to: from + 1, type: "pipe" });
  }

  return tokens;
};

const ENTRY_SEPARATOR = /:(\s|$)/;
const ENTRY_VALUE_SPEC = /([A-Za-z][A-Za-z0-9]*)(\([^)]*\))?\s*$/;

// Setting やパレットの「項目: 値」「記号: 部品(引数)」の行から、項目と、部品の名前と引数を拾う
const scanEntry = (line: string): Token[] => {
  const separatorIndex = line.search(ENTRY_SEPARATOR);
  const index = separatorIndex >= 0 ? separatorIndex : line.indexOf(":");
  if (index <= 0 || line.startsWith("|")) return [];

  const tokens: Token[] = [{ from: 0, to: index + 1, type: "metaKey" }];

  const valueStart = index + 1;
  const specMatch = line.slice(valueStart).match(ENTRY_VALUE_SPEC);
  if (specMatch && specMatch.index !== undefined) {
    const nameFrom = valueStart + specMatch.index;
    tokens.push({ from: nameFrom, to: nameFrom + specMatch[1].length, type: "call" });
    if (specMatch[2]) {
      tokens.push({ from: nameFrom + specMatch[1].length, to: nameFrom + specMatch[1].length + specMatch[2].length, type: "args" });
    }
  }

  return tokens;
};

// 文書を、行ごとに読む
export const analyzeMarkdown = (text: string, options: AnalyzeOptions): LineInfo[] => {
  const lines = text.split("\n");
  const infos: LineInfo[] = [];
  const patterns = patternsOf(options.syntax ?? DEFAULT_SYNTAX);
  let page = 0;
  let isInFence = false;

  for (const line of lines) {
    if ((options.shouldSplitPages ? FENCE : PLAIN_FENCE).test(line)) {
      isInFence = !isInFence;
      infos.push({ kind: "fence", page, tokens: [{ from: 0, to: line.length, type: "code" }] });
      continue;
    }

    if (isInFence) {
      infos.push({ kind: "normal", page, tokens: [{ from: 0, to: line.length, type: "code" }] });
      continue;
    }

    if (options.shouldSplitPages && PAGE_BREAK.test(line)) {
      page += 1;
      infos.push({ kind: "pageBreak", page, tokens: [] });
      continue;
    }

    if (options.shouldSplitPages && REGION_BREAK.test(line)) {
      infos.push({ kind: "regionBreak", page, tokens: [] });
      continue;
    }

    const tokens: Token[] = [];

    const headingMatch = line.match(HEADING);
    const markerMatch = line.match(patterns.listMarker);
    const metaMatch = options.shouldSplitPages && page === 0 ? line.match(META_KEY) : null;

    if (headingMatch) {
      tokens.push({ from: 0, to: line.length, type: "heading" });
    } else if (markerMatch) {
      const from = markerMatch[1].length;
      tokens.push({ from, to: from + markerMatch[2].length, type: "listMarker" });
    } else if (metaMatch) {
      tokens.push({ from: 0, to: metaMatch[1].length + 1, type: "metaKey" });
    }

    // Setting とパレットでは、「項目: 値」の行を、項目と部品に色分けする
    if (!options.shouldSplitPages && !headingMatch && !markerMatch) tokens.push(...scanEntry(line));

    tokens.push(...scanInline(line, patterns.inline));
    infos.push({ kind: "normal", page, tokens });
  }

  return infos;
};
