import type { Props } from "../../../Core/Types";
import { parseArguments } from "./parseArguments";

export interface Entry {
  key: string;
  value: string;
}

// 「項目: 値」を、項目と値に分ける。
// 区切りは、「: 」(コロンのあとに空白)の最初のもの。なければ、最初の「:」。
// (記号の中に : があっても、書ける: `:,:: Icon`)
export const splitEntry = (text: string): Entry | null => {
  const separatorIndex = text.search(/:(\s|$)/);
  const index = separatorIndex >= 0 ? separatorIndex : text.indexOf(":");

  if (index <= 0) return null;

  return { key: text.slice(0, index).trim(), value: text.slice(index + 1).trim() };
};

export interface ComponentSpec {
  name: string;
  props: Props;
  // 引数の中に書いた、名前のない指定(group など)
  flags: string[];
}

const COMPONENT_SPEC = /^([A-Za-z][A-Za-z0-9]*)\s*(?:\((.*)\))?$/;

// 「CheckList(group, icon=Sparkles)」を、名前と、引数と、名前のない指定(group)に分ける。読めないときは null
export const parseComponentSpec = (text: string): ComponentSpec | null => {
  const match = text.trim().match(COMPONENT_SPEC);
  if (!match) return null;

  const { positional, named } = parseArguments(match[2] ?? "");

  return { name: match[1], props: named, flags: positional };
};
