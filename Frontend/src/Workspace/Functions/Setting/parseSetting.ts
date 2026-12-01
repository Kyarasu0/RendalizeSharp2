import type { LineRule, Setting, WrapRule } from "../../../Core/Types";
import { parseArguments } from "../Markdown/parseArguments";
import { parseTables } from "../Markdown/parseTables";
import type { TableRow } from "../Markdown/parseTables";
import { isEnabled } from "./isEnabled";

const DEFAULT_SETTING_NAME = "Setting";

export class SettingParseError extends Error {
  readonly line: number;

  constructor(line: number, message: string) {
    super(`Setting の ${line} 行目: ${message}`);
    this.name = "SettingParseError";
    this.line = line;
  }
}

const assertCellCount = (row: TableRow, minimum: number, columns: string) => {
  if (row.cells.length < minimum) {
    throw new SettingParseError(row.line, `列が足りません(${columns} が必要です)`);
  }
};

// 「項目 | 値」の表を、オブジェクトにする
const toKeyValue = (rows: TableRow[] = []): Record<string, string> => {
  const result: Record<string, string> = {};

  for (const row of rows) {
    assertCellCount(row, 2, "項目と値");
    result[row.cells[0]] = row.cells[1];
  }

  return result;
};

// 記号には、記号 + 空白の空白が要る。書いていなければ足す
const withTrailingSpace = (marker: string): string => (/\s$/.test(marker) ? marker : `${marker} `);

const toLineRules = (rows: TableRow[] = []): LineRule[] =>
  rows.map((row) => {
    assertCellCount(row, 2, "記号とコンポーネント");

    if (row.cells[0].trim() === "") {
      throw new SettingParseError(row.line, "記号が空です");
    }

    return {
      marker: withTrailingSpace(row.cells[0]),
      component: row.cells[1],
      group: isEnabled(row.cells[2]),
      props: parseArguments(row.cells[3] ?? "").named,
    };
  });

const toWrapRules = (rows: TableRow[] = []): WrapRule[] =>
  rows.map((row) => {
    assertCellCount(row, 3, "開始と終了とコンポーネント");

    if (row.cells[0] === "" || row.cells[1] === "") {
      throw new SettingParseError(row.line, "開始記号と終了記号が必要です");
    }

    return {
      open: row.cells[0],
      close: row.cells[1],
      component: row.cells[2],
      props: parseArguments(row.cells[3] ?? "").named,
    };
  });

// md の Setting を読んで、設定にする
export const parseSetting = (markdown: string): Setting => {
  const { title, sections } = parseTables(markdown);

  return {
    name: title?.replace(/^Setting:\s*/, "") ?? DEFAULT_SETTING_NAME,
    theme: toKeyValue(sections.theme),
    slide: toKeyValue(sections.slide),
    page: toKeyValue(sections.page),
    keys: toKeyValue(sections.keys),
    lineRules: toLineRules(sections.line),
    wrapRules: toWrapRules(sections.wrap),
  };
};
