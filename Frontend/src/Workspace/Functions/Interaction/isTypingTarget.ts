// 文字を入力しているところか(入力中は、キー操作でページや効果を動かさない)
export const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

// ボタンやリンクの上でのスペースは、クリックとして扱う
export const isClickableTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement && ["BUTTON", "A"].includes(target.tagName);
