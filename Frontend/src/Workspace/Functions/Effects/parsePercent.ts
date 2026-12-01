// 「50%」を 0.5 にする。数だけ(0.5)のときは、そのまま使う。0〜1 の外は、端に寄せる
export const parsePercent = (text: string | undefined, fallback: number): number => {
  if (text === undefined || text.trim() === "") return fallback;

  const trimmed = text.trim();
  const value = trimmed.endsWith("%") ? Number(trimmed.slice(0, -1)) / 100 : Number(trimmed);

  return Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : fallback;
};
