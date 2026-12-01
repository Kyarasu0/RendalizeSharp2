export interface ResolvedRatios {
  // 領域ごとの大きさ(%)
  ratios: number[];
  // 比率が使えなかったときの理由(使えたときは null)
  warning: string | null;
}

const PERCENT = /^(\d+(?:\.\d+)?)%$/;
const SUM_TOLERANCE = 0.01;

const toEqualRatios = (regionCount: number): number[] =>
  Array.from({ length: regionCount }, () => 100 / regionCount);

// \Layout(columns, 30%, 60%, 10%) の比率を、領域の数に合わせて整える
// 書き方が合わないときは、警告を返して、等分にする
export const resolveRatios = (ratioTexts: string[], regionCount: number): ResolvedRatios => {
  const equalRatios = toEqualRatios(regionCount);

  // 比率を書いていなければ、等分にする
  if (ratioTexts.length === 0) return { ratios: equalRatios, warning: null };

  if (ratioTexts.length !== regionCount) {
    return {
      ratios: equalRatios,
      warning: `領域は ${regionCount} つですが、比率は ${ratioTexts.length} つ書かれています。等分にします`,
    };
  }

  const ratios = ratioTexts.map((text) => Number(text.trim().match(PERCENT)?.[1]));

  if (ratios.some((ratio) => Number.isNaN(ratio))) {
    return {
      ratios: equalRatios,
      warning: `比率は 30% のように書いてください(${ratioTexts.join(", ")})。等分にします`,
    };
  }

  const sum = ratios.reduce((total, ratio) => total + ratio, 0);

  if (Math.abs(sum - 100) > SUM_TOLERANCE) {
    return {
      ratios: equalRatios,
      warning: `比率の合計が ${sum}% です。100% にしてください。等分にします`,
    };
  }

  return { ratios, warning: null };
};
