import { useEffect } from "react";
import confetti from "canvas-confetti";
import type { EffectProps } from "../../../../Core/ComponentTypes";
import { parsePercent } from "../../../Functions/Effects/parsePercent";
import { useLatest } from "../../../Functions/Interaction/useLatest";

const DEFAULT_COUNT = 160;
const DEFAULT_SPREAD = 80;
// 紙吹雪が画面の上に出るように、重なり順を高くする
const Z_INDEX = 50;

// 紙吹雪(x と y で、噴き出す場所を決める。count で量、spread で広がりを決める)
export const Confetti = ({ props, onDone }: EffectProps) => {
  const onDoneRef = useLatest(onDone);
  const { x, y, count, spread } = props;

  useEffect(() => {
    void Promise.resolve(
      confetti({
        particleCount: Number(count) || DEFAULT_COUNT,
        spread: Number(spread) || DEFAULT_SPREAD,
        origin: { x: parsePercent(x, 0.5), y: parsePercent(y, 0.7) },
        zIndex: Z_INDEX,
      }),
    ).then(() => onDoneRef.current());
  }, [x, y, count, spread, onDoneRef]);

  return null;
};
