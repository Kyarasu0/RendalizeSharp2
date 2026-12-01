const PALETTE_NAMES = ["primary", "accent", "red", "blue", "yellow", "green", "text", "text-muted"];

// 旧 Rendalize の JSON にある Tailwind の色名(bg-sky-500 など)を、パレットの色に寄せる
const TAILWIND_TO_PALETTE: Record<string, string> = {
  sky: "blue",
  blue: "blue",
  cyan: "blue",
  indigo: "primary",
  violet: "primary",
  purple: "primary",
  fuchsia: "accent",
  lime: "green",
  green: "green",
  emerald: "green",
  teal: "green",
  red: "red",
  rose: "red",
  pink: "red",
  orange: "accent",
  amber: "yellow",
  yellow: "yellow",
};

const TAILWIND_COLOR = /^bg-([a-z]+)-\d{2,3}$/;

// データ(JSON)に書かれた色を、CSS の色にする(パレットの名前は変数に、#fd7979 などはそのまま、bg-sky-500 はパレットの近い色に)
export const resolveCssColor = (value: unknown, fallback = "var(--color-primary)"): string => {
  if (typeof value !== "string" || value.trim() === "") return fallback;

  const name = value.trim();
  if (PALETTE_NAMES.includes(name)) return `var(--color-${name})`;

  const tailwindName = name.match(TAILWIND_COLOR)?.[1];
  if (tailwindName !== undefined) {
    const paletteName = TAILWIND_TO_PALETTE[tailwindName];
    return paletteName ? `var(--color-${paletteName})` : fallback;
  }

  return name;
};
