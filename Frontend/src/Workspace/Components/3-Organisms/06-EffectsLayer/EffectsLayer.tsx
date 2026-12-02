import { useCallback, useEffect, useRef, useState } from "react";
import { useThemeParts } from "../../../../Core/Contexts/useThemeParts";
import { activeSteps, finishStep, startRun } from "../../../Functions/Effects/effectRuns";
import type { EffectRun } from "../../../Functions/Effects/effectRuns";
import { parseEffectPlan } from "../../../Functions/Effects/parseEffectPlan";
import { findEffectForKey, findReservedKeys } from "../../../Functions/Interaction/bindEffectKeys";
import { isTypingTarget } from "../../../Functions/Interaction/isTypingTarget";
import { useLatest } from "../../../Functions/Interaction/useLatest";
import styles from "./EffectsLayer.module.css";

interface Props {
  // Setting の keys の表(キー → 効果の書き方)
  keys: Record<string, string>;
}

// 登録されていない効果は、警告を出して、すぐに終わらせる
const MissingEffect = ({ name, onDone }: { name: string; onDone: () => void }) => {
  const onDoneRef = useLatest(onDone);

  useEffect(() => {
    console.warn(`Effect「${name}」は登録されていません`);
    onDoneRef.current();
  }, [name, onDoneRef]);

  return null;
};

// キーを押すと、Setting の keys の表で割り当てた効果を、画面の上に出す
export const EffectsLayer = ({ keys }: Props) => {
  const themeParts = useThemeParts();
  const [runs, setRuns] = useState<EffectRun[]>([]);
  const nextRunIdRef = useRef(1);
  // 同じステップの「終わった」を、2回数えない(開発中の二重実行への備え)
  const finishedStepsRef = useRef(new Set<string>());

  useEffect(() => {
    const reservedKeys = findReservedKeys(keys);
    if (reservedKeys.length > 0) {
      console.warn(`ページ送りに使うキーは、効果に割り当てられません: ${reservedKeys.join("、")}`);
    }
  }, [keys]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || isTypingTarget(event.target)) return;

      const effectText = findEffectForKey(keys, event);
      if (effectText === null) return;

      try {
        const run = startRun(nextRunIdRef.current++, parseEffectPlan(effectText));
        if (run) setRuns((current) => [...current, run]);
      } catch (error) {
        console.warn(`キー「${event.key}」の効果を読めません`, error);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [keys]);

  const handleDone = useCallback((runId: number, stageIndex: number, stepIndex: number) => {
    const stepKey = `${runId}-${stageIndex}-${stepIndex}`;
    if (finishedStepsRef.current.has(stepKey)) return;
    finishedStepsRef.current.add(stepKey);

    setRuns((current) =>
      current.flatMap((run) => {
        if (run.id !== runId || run.stageIndex !== stageIndex) return [run];

        const next = finishStep(run);
        return next ? [next] : [];
      }),
    );
  }, []);

  return (
    <div className={styles.layer} aria-hidden="true" data-print="hide">
      {runs.flatMap((run) =>
        activeSteps(run).map((step, stepIndex) => {
          const EffectComponent = themeParts.effects[step.name];
          const onDone = () => handleDone(run.id, run.stageIndex, stepIndex);
          const key = `${run.id}-${run.stageIndex}-${stepIndex}`;

          return EffectComponent ? (
            <EffectComponent key={key} props={step.props} onDone={onDone} />
          ) : (
            <MissingEffect key={key} name={step.name} onDone={onDone} />
          );
        }),
      )}
    </div>
  );
};
