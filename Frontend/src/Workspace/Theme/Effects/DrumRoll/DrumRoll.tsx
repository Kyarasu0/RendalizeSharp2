import { useEffect } from "react";
import type { EffectProps } from "../../../../Core/ComponentTypes";
import { computeDrumRollHits } from "../../../Functions/Effects/computeDrumRollHits";
import { useLatest } from "../../../Functions/Interaction/useLatest";

const DEFAULT_DURATION_MS = 2000;
const NOISE_SECONDS = 0.12;
// 最後の1回のあと、音が消えるのを待つ時間(ミリ秒)
const TAIL_MS = 400;

// 一瞬のノイズ(スネアドラムの叩く音のもと)
const createNoiseBuffer = (context: AudioContext): AudioBuffer => {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * NOISE_SECONDS), context.sampleRate);
  const samples = buffer.getChannelData(0);

  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;

  return buffer;
};

// ドラムロール(音のファイルは使わず、ブラウザの音声機能で作る。だんだん速く、強くなる)
export const DrumRoll = ({ props, onDone }: EffectProps) => {
  const onDoneRef = useLatest(onDone);
  const duration = Number(props.duration) || DEFAULT_DURATION_MS;

  useEffect(() => {
    const context = new AudioContext();
    const noise = createNoiseBuffer(context);
    const startTime = context.currentTime + 0.05;

    // キーを押した操作から始まるので、音を出してよい状態にする
    void context.resume();

    for (const hit of computeDrumRollHits(duration)) {
      const time = startTime + hit.atMs / 1000;
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();

      source.buffer = noise;
      filter.type = "bandpass";
      filter.frequency.value = 1800;
      gain.gain.setValueAtTime(hit.gain * 0.6, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

      source.connect(filter).connect(gain).connect(context.destination);
      source.start(time);
    }

    const timer = window.setTimeout(() => onDoneRef.current(), duration + TAIL_MS);

    return () => {
      window.clearTimeout(timer);
      void context.close();
    };
  }, [duration, onDoneRef]);

  return null;
};
