import { resolveSlideKey } from "../Slide/moveSlide";

export interface KeyInput {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}

// ページ送りに使うキー(矢印、PageUp、PageDown、スペース、Home、End)は、効果には割り当てられない
export const isReservedKey = (key: string): boolean => resolveSlideKey(key) !== null;

// Setting の keys の表から、予約されたキーを探す(割り当てても動かないので、警告に使う)
export const findReservedKeys = (keys: Record<string, string>): string[] =>
  Object.keys(keys).filter(isReservedKey);

// 押されたキーに割り当てられた効果(Setting の書き方のまま)を探す
export const findEffectForKey = (keys: Record<string, string>, input: KeyInput): string | null => {
  // ショートカット(Ctrl、Command、Alt との組み合わせ)は、使わない
  if (input.ctrlKey || input.metaKey || input.altKey) return null;
  if (isReservedKey(input.key)) return null;

  const boundKey = Object.keys(keys).find(
    (candidate) =>
      candidate === input.key ||
      // 1文字のキーは、大文字と小文字を区別しない
      (candidate.length === 1 && candidate.toLowerCase() === input.key.toLowerCase()),
  );

  return boundKey === undefined ? null : keys[boundKey];
};
