import { describe, expect, it } from "vitest";
import { parseFontFaces, toFontFaceCss } from "./parseFontFaces";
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

describe("フォントパレットの files", () => {
  const FONT_PALETTE = `# FontPalette: Sample

| 名前 | 値 |
|---|---|
| body | Sample, sans-serif |

## files
| フォント名 | ファイル |
|---|---|
| Sample | sample.ttf |
`;

  it("files の表は、パレットの値にしない", () => {
    expect(parsePalette(FONT_PALETTE)).toEqual({ body: "Sample, sans-serif" });
  });

  it("files の表から、フォント名とファイルを読む", () => {
    expect(parseFontFaces(FONT_PALETTE)).toEqual([{ family: "Sample", file: "sample.ttf" }]);
  });

  it("files の列が足りないときは、行番号つきのエラーにする", () => {
    expect(() => parseFontFaces("## files\n| フォント名 |\n|---|\n| Sample |")).toThrow(PaletteParseError);
  });

  it("@font-face の CSS を作る(場所が分からないフォントは、読み飛ばす)", () => {
    const css = toFontFaceCss(
      [
        { family: "Sample", file: "sample.ttf" },
        { family: "Missing", file: "missing.ttf" },
      ],
      (file) => (file === "sample.ttf" ? "/fonts/sample.ttf" : undefined),
    );

    expect(css).toBe(
      '@font-face { font-family: "Sample"; src: url("/fonts/sample.ttf"); font-display: swap; }',
    );
  });

  it("CSS を壊す文字は、取り除く", () => {
    const css = toFontFaceCss([{ family: 'A"}; body{', file: "a.ttf" }], () => "/a.ttf");
    expect(css).not.toContain("}; body");
  });
});

describe("パレット(1行で書く形)", () => {
  it("名前: 値 を、パレットにする(値が # で始まっても、カンマがあってもよい)", () => {
    const palette = parsePalette("# ColorPalette: Mine\n\nbackground: #fbfbfd\nbody: system-ui, \"Noto Sans JP\", sans-serif");

    expect(palette).toEqual({ background: "#fbfbfd", body: 'system-ui, "Noto Sans JP", sans-serif' });
  });

  it("フォント名: ファイル を、files から読む(パレットの値にはしない)", () => {
    const text = "# FontPalette: Mine\nbody: Mine, sans-serif\n\n## files\nMine: Mine.otf";

    expect(parsePalette(text)).toEqual({ body: "Mine, sans-serif" });
    expect(parseFontFaces(text)).toEqual([{ family: "Mine", file: "Mine.otf" }]);
  });

  it("書き方が違う行は、行番号つきのエラーにする", () => {
    expect(() => parsePalette("# ColorPalette: Mine\nこれは何か")).toThrow("2 行目");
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
