const PALETTE_NAMES = ["primary", "accent", "red", "blue", "yellow", "green", "text", "text-muted"];

// データ(JSON)に書かれた色を、CSS の色にする(パレットの名前なら変数に、#fd7979 などはそのまま)
export const resolveCssColor = (value: unknown, fallback = "var(--color-primary)"): string => {
  if (typeof value !== "string" || value.trim() === "") return fallback;

  const name = value.trim();
  return PALETTE_NAMES.includes(name) ? `var(--color-${name})` : name;
};
