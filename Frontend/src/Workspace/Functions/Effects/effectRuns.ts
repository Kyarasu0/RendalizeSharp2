import type { EffectPlan, EffectStep } from "./parseEffectPlan";

// 実行中の効果の連なり(いま、どの段まで進んだか)
export interface EffectRun {
  id: number;
  plan: EffectPlan;
  stageIndex: number;
  // いまの段で、まだ終わっていないステップの数
  remaining: number;
}

// 効果を始める(中身がないときは null)
export const startRun = (id: number, plan: EffectPlan): EffectRun | null =>
  plan.length === 0 ? null : { id, plan, stageIndex: 0, remaining: plan[0].length };

// いまの段で動かすステップ
export const activeSteps = (run: EffectRun): EffectStep[] => run.plan[run.stageIndex];

// 1つのステップが終わったときの、次の状態(全部終わったら null)
export const finishStep = (run: EffectRun): EffectRun | null => {
  const remaining = run.remaining - 1;
  if (remaining > 0) return { ...run, remaining };

  const nextStageIndex = run.stageIndex + 1;
  if (nextStageIndex >= run.plan.length) return null;

  return { ...run, stageIndex: nextStageIndex, remaining: run.plan[nextStageIndex].length };
};
