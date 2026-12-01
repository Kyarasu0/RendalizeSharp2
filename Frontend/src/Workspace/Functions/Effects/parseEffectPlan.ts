import type { Props } from "../../../Core/Types";
import { parseSpec } from "../Markdown/parseSpec";

export interface EffectStep {
  name: string;
  props: Props;
}

// 「段」を順に実行する。1つの段の中のステップは、同時に動く
export type EffectPlan = EffectStep[][];

// 効果の書き方が読めないときの、エラー
export { SpecError as EffectPlanError } from "../Markdown/parseSpec";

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

const parseStep = (text: string): EffectStep => parseSpec(text);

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
