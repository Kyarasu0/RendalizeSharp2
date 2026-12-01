export type SlideCommand =
  | { kind: "move"; delta: number }
  | { kind: "jump"; to: "first" | "last" };

const NEXT_KEYS = ["ArrowRight", "ArrowDown", "PageDown", " "];
const PREVIOUS_KEYS = ["ArrowLeft", "ArrowUp", "PageUp"];

// 押されたキーを、スライドの操作にする(どのキーでもなければ null)
export const resolveSlideKey = (key: string): SlideCommand | null => {
  if (NEXT_KEYS.includes(key)) return { kind: "move", delta: 1 };
  if (PREVIOUS_KEYS.includes(key)) return { kind: "move", delta: -1 };
  if (key === "Home") return { kind: "jump", to: "first" };
  if (key === "End") return { kind: "jump", to: "last" };

  return null;
};

// 操作を適用した、次のページの番号(範囲の外には出ない)
export const applySlideCommand = (
  currentIndex: number,
  command: SlideCommand,
  pageCount: number,
): number => {
  const lastIndex = Math.max(pageCount - 1, 0);

  if (command.kind === "jump") return command.to === "first" ? 0 : lastIndex;

  return Math.min(Math.max(currentIndex + command.delta, 0), lastIndex);
};
