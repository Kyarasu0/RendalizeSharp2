import type { LineRule, Setting, WrapRule } from "../../../Core/Types";
import { parseArguments } from "../Markdown/parseArguments";
import { parseComponentSpec, splitEntry } from "../Markdown/parseEntries";
import { parseTables } from "../Markdown/parseTables";
import type { EntryLine, TableRow } from "../Markdown/parseTables";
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

// 「項目 | 値」の表と、「項目: 値」の行を、オブジェクトにする
const toKeyValue = (rows: TableRow[] = [], entries: EntryLine[] = []): Record<string, string> => {
  const result: Record<string, string> = {};

  for (const row of rows) {
    assertCellCount(row, 2, "項目と値");
    result[row.cells[0]] = row.cells[1];
  }

  for (const entry of entries) {
    const parsed = splitEntry(entry.text);
    if (!parsed) throw new SettingParseError(entry.line, "「項目: 値」の形で書いてください");

    result[parsed.key] = parsed.value;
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

// 「##: h1」「-: CheckList(group, color=primary)」の行を、行頭型の記号にする
const entriesToLineRules = (entries: EntryLine[] = []): LineRule[] =>
  entries.map((entry) => {
    const parsed = splitEntry(entry.text);
    if (!parsed) throw new SettingParseError(entry.line, "「記号: コンポーネント」の形で書いてください");

    const spec = parseComponentSpec(parsed.value);
    if (!spec) {
      throw new SettingParseError(entry.line, `「${parsed.value}」は、コンポーネントの名前(と引数)として読めません`);
    }

    const unknownFlag = spec.flags.find((flag) => flag !== "group");
    if (unknownFlag) {
      throw new SettingParseError(entry.line, `「${unknownFlag}」は分かりません。名前だけで書けるのは group です(引数は icon=Sparkles のように書きます)`);
    }

    return {
      marker: withTrailingSpace(parsed.key),
      component: spec.name,
      group: spec.flags.includes("group"),
      props: spec.props,
    };
  });

// 「==,==: Marker(color=yellow)」「```,```: CodeBlock(block)」「$$,$$: Math(raw)」の行を、挟み型の記号にする(開始と終了は、カンマで分ける。1つだけなら、同じ記号で挟む)
const entriesToWrapRules = (entries: EntryLine[] = []): WrapRule[] =>
  entries.map((entry) => {
    const parsed = splitEntry(entry.text);
    if (!parsed) throw new SettingParseError(entry.line, "「開始,終了: コンポーネント」の形で書いてください");

    const commaIndex = parsed.key.indexOf(",");
    const open = (commaIndex >= 0 ? parsed.key.slice(0, commaIndex) : parsed.key).trim();
    const close = (commaIndex >= 0 ? parsed.key.slice(commaIndex + 1) : parsed.key).trim();
    if (open === "" || close === "") throw new SettingParseError(entry.line, "開始記号と終了記号が必要です");

    const spec = parseComponentSpec(parsed.value);
    if (!spec) {
      throw new SettingParseError(entry.line, `「${parsed.value}」は、コンポーネントの名前(と引数)として読めません`);
    }

    const unknownFlag = spec.flags.find((flag) => flag !== "block" && flag !== "raw");
    if (unknownFlag) {
      throw new SettingParseError(entry.line, `「${unknownFlag}」は分かりません。名前だけで書けるのは block と raw です(引数は columns=2 のように書きます)`);
    }

    return {
      open,
      close,
      component: spec.name,
      props: spec.props,
      block: spec.flags.includes("block"),
      ...(spec.flags.includes("raw") ? { isRaw: true } : {}),
    };
  });

const toWrapRules = (rows: TableRow[] = []): WrapRule[] =>
  rows.map((row) => {
    assertCellCount(row, 3, "開始と終了とコンポーネント");

    if (row.cells[0] === "" || row.cells[1] === "") {
      throw new SettingParseError(row.line, "開始記号と終了記号が必要です");
    }

    const args = parseArguments(row.cells[3] ?? "");

    return {
      open: row.cells[0],
      close: row.cells[1],
      component: row.cells[2],
      props: args.named,
      block: args.positional.includes("block"),
      ...(args.positional.includes("raw") ? { isRaw: true } : {}),
    };
  });

// md の Setting を読んで、設定にする
export const parseSetting = (markdown: string): Setting => {
  const { title, sections, entries } = parseTables(markdown);

  return {
    name: title?.replace(/^Setting:\s*/, "") ?? DEFAULT_SETTING_NAME,
    theme: toKeyValue(sections.theme, entries.theme),
    slide: toKeyValue(sections.slide, entries.slide),
    page: toKeyValue(sections.page, entries.page),
    keys: toKeyValue(sections.keys, entries.keys),
    lineRules: [...toLineRules(sections.line), ...entriesToLineRules(entries.line)],
    wrapRules: [...toWrapRules(sections.wrap), ...entriesToWrapRules(entries.wrap)],
  };
};
