export interface TableRow {
  cells: string[];
  // md の何行目か(エラーの表示に使う)
  line: number;
}

// 表ではない行(「項目: 値」「記号: 部品」のような、1行で書く設定)
export interface EntryLine {
  text: string;
  line: number;
}

export interface ParsedTables {
  // 先頭の「# 見出し」の文字
  title: string | null;
  // 「## 見出し」ごとの、表の行
  sections: Record<string, TableRow[]>;
  // 「## 見出し」ごとの、表ではない行(空行と、コードブロックの中は除く)
  entries: Record<string, EntryLine[]>;
}

const TABLE_LINE = /^\s*\|.*\|\s*$/;
const SEPARATOR_CELL = /^:?-+:?$/;
const UNESCAPED_PIPE = /(?<!\\)\|/;
const BACKTICK_WRAPPED = /^`(.*)`$/;

// 「| a | b |」の1行を、セルに分ける(\| は | という文字にする)
const splitCells = (line: string): string[] => {
  const inner = line.trim().slice(1, -1);

  return inner.split(UNESCAPED_PIPE).map((rawCell) => {
    const cell = rawCell.trim().replace(/\\\|/g, "|");
    const wrapped = cell.match(BACKTICK_WRAPPED);

    // バッククォートで囲むと、前後の空白を残せる
    return wrapped ? wrapped[1] : cell;
  });
};

// md の「## 見出し」と、その下の表を読む(表の1行目は見出し行なので、読み飛ばす)
export const parseTables = (markdown: string): ParsedTables => {
  const sections: Record<string, TableRow[]> = {};
  const entries: Record<string, EntryLine[]> = {};
  let isInCodeBlock = false;
  let title: string | null = null;
  let currentSection = "";
  let isInTable = false;

  markdown
    .replace(/\r\n/g, "\n")
    .split("\n")
    .forEach((line, index) => {
      const sectionMatch = line.match(/^##\s+(.+?)\s*$/);
      const titleMatch = line.match(/^#\s+(.+?)\s*$/);

      if (sectionMatch) {
        currentSection = sectionMatch[1];
        isInTable = false;
        return;
      }

      if (titleMatch && title === null) {
        title = titleMatch[1];
        return;
      }

      // 記号の表(line、wrap)には、``` を記号として書くので、コードブロックの印にはしない
      const isSymbolSection = currentSection === "line" || currentSection === "wrap";

      if (!isSymbolSection && line.trim().startsWith("```")) {
        isInCodeBlock = !isInCodeBlock;
        isInTable = false;
        return;
      }

      if (!TABLE_LINE.test(line)) {
        isInTable = false;

        if (!isInCodeBlock && line.trim() !== "") {
          entries[currentSection] ??= [];
          entries[currentSection].push({ text: line.trim(), line: index + 1 });
        }

        return;
      }

      const cells = splitCells(line);

      // 表の1行目(見出し行)は読み飛ばす
      if (!isInTable) {
        isInTable = true;
        return;
      }

      // 「|---|---|」の区切り行は読み飛ばす
      if (cells.every((cell) => SEPARATOR_CELL.test(cell))) return;

      sections[currentSection] ??= [];
      sections[currentSection].push({ cells, line: index + 1 });
    });

  return { title, sections, entries };
};
