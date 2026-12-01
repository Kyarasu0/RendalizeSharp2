import type { Props } from "../../../Core/Types";
import { parseArguments } from "../Markdown/parseArguments";

export interface EffectStep {
  name: string;
  props: Props;
}

// 「段」を順に実行する。1つの段の中のステップは、同時に動く
export type EffectPlan = EffectStep[][];

export class EffectPlanError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EffectPlanError";
  }
}

const STEP = /^([A-Za-z][A-Za-z0-9]*)\s*(?:\((.*)\))?$/;

// 括弧の外にある区切りだけで、文字を分ける(引数の中の + や > では、分けない)
const splitOutsideParentheses = (text: string, separator: string): string[] => {
  const parts: string[] = [];
  let current = "";
  let depth = 0;

  for (const character of text) {
    if (character === "(") depth++;
    if (character === ")") depth = Math.max(depth - 1, 0);

    if (character === separator && depth === 0) {
      parts.push(current);
      current = "";
      continue;
    }

    current += character;
  }

  parts.push(current);
  return parts;
};

const parseStep = (text: string): EffectStep => {
  const match = text.match(STEP);

  if (!match) {
    throw new EffectPlanError(`「${text}」は、Effect の名前(と引数)として読めません`);
  }

  return { name: match[1], props: parseArguments(match[2] ?? "").named };
};

// 「DrumRoll > Confetti(x=50%) + Sound(src=a.mp3)」のような、Setting の書き方を読む
//   >  : 前の効果が終わってから、次を始める
//   +  : 同時に動かす
export const parseEffectPlan = (text: string): EffectPlan =>
  splitOutsideParentheses(text, ">")
    .map((stageText) =>
      splitOutsideParentheses(stageText, "+")
        .map((stepText) => stepText.trim())
        .filter((stepText) => stepText !== "")
        .map(parseStep),
    )
    .filter((stage) => stage.length > 0);
