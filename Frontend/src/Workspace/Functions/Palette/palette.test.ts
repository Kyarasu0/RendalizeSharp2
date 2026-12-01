import { describe, expect, it } from "vitest";
import { parsePalette, PaletteParseError } from "./parsePalette";
import { resolveColor } from "./resolveColor";
import { resolvePaletteValue } from "./resolvePaletteValue";
import { toCssVariables } from "./toCssVariables";

describe("parsePalette", () => {
  it("名前と値の表を、パレットにする", () => {
    const palette = parsePalette("# ColorPalette: Standard\n| 名前 | 値 |\n|---|---|\n| red | #e5484d |\n| blue | #3b82f6 |");
    expect(palette).toEqual({ red: "#e5484d", blue: "#3b82f6" });
  });

  it("見出しが複数あっても、まとめて読む", () => {
    const palette = parsePalette("## a\n| 名前 | 値 |\n|---|---|\n| x | 1 |\n\n## b\n| 名前 | 値 |\n|---|---|\n| y | 2 |");
    expect(palette).toEqual({ x: "1", y: "2" });
  });

  it("名前に使えない文字があるときは、行番号つきのエラーにする", () => {
    const broken = "| 名前 | 値 |\n|---|---|\n| 赤 | #f00 |";
    expect(() => parsePalette(broken)).toThrow(PaletteParseError);
    expect(() => parsePalette(broken)).toThrow("3 行目");
  });

  it("列が足りないときは、エラーにする", () => {
    expect(() => parsePalette("| 名前 |\n|---|\n| red |")).toThrow(PaletteParseError);
  });
});

describe("resolveColor", () => {
  const colorPalette = { red: "#e5484d" };

  it("パレットにある名前は、CSS 変数にする", () => {
    expect(resolveColor("red", colorPalette)).toBe("var(--color-red)");
  });

  it("#FF0000 のようなカラーコードは、そのまま使う", () => {
    expect(resolveColor("#FF0000", colorPalette)).toBe("#FF0000");
  });

  it("パレットにない名前も、そのまま使う", () => {
    expect(resolveColor("tomato", colorPalette)).toBe("tomato");
  });
});

describe("resolvePaletteValue", () => {
  it("文字サイズの名前は、CSS 変数にして、rem の値はそのまま使う", () => {
    const fontSizePalette = { small: "0.875rem" };
    expect(resolvePaletteValue("small", "font-size", fontSizePalette)).toBe("var(--font-size-small)");
    expect(resolvePaletteValue("1.2rem", "font-size", fontSizePalette)).toBe("1.2rem");
  });
});

describe("toCssVariables", () => {
  it("接頭辞をつけた、CSS 変数の一覧にする", () => {
    expect(toCssVariables("color", { red: "#e5484d" })).toEqual({ "--color-red": "#e5484d" });
  });
});
