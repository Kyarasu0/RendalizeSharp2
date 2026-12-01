import type { Props } from "../../../Core/Types";
import { parseArguments } from "./parseArguments";

export interface Spec {
  name: string;
  props: Props;
}

export class SpecError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SpecError";
  }
}

const SPEC = /^([A-Za-z][A-Za-z0-9]*)\s*(?:\((.*)\))?$/;

// 「ImageBackground(src=a.png, dim=0.4)」のような、名前と引数の書き方を読む(引数は、省略できる)
export const parseSpec = (text: string): Spec => {
  const match = text.trim().match(SPEC);

  if (!match) {
    throw new SpecError(`「${text}」は、名前(と引数)として読めません`);
  }

  return { name: match[1], props: parseArguments(match[2] ?? "").named };
};

// 読めないときは、書いたままの文字を名前として、引数なしで返す(Setting の書き間違いで、画面を止めないため)
export const parseSpecOrName = (text: string): Spec => {
  try {
    return parseSpec(text);
  } catch {
    return { name: text.trim(), props: {} };
  }
};
