export interface DrumHit {
  // 始まってから、何ミリ秒後か
  atMs: number;
  // 音の大きさ(0〜1)
  gain: number;
}

const START_INTERVAL_MS = 110;
const END_INTERVAL_MS = 30;
const START_GAIN = 0.25;

// ドラムロールの、叩く時刻と強さ(だんだん速く、強くなって、最後に強く1回叩く)
export const computeDrumRollHits = (durationMs: number): DrumHit[] => {
  const hits: DrumHit[] = [];
  let time = 0;

  while (time < durationMs) {
    const progress = time / durationMs;

    hits.push({ atMs: time, gain: START_GAIN + (1 - START_GAIN) * progress });
    time += START_INTERVAL_MS - (START_INTERVAL_MS - END_INTERVAL_MS) * progress;
  }

  hits.push({ atMs: durationMs, gain: 1 });
  return hits;
};
