import { describe, expect, it } from "vitest";
import { resolveTextStyle } from "./resolveTextStyle";

const palettes = {
  colorPalette: { red: "#f00" },
  fontPalette: { title: "serif" },
  fontSizePalette: { large: "2rem" },
};

describe("resolveTextStyle", () => {
  it("パレットの名前を、CSS 変数にする", () => {
    expect(resolveTextStyle({ color: "red", font: "title", fontSize: "large", align: "center" }, palettes)).toEqual({
      color: "var(--color-red)",
      fontFamily: "var(--font-title)",
      fontSize: "var(--font-size-large)",
      textAlign: "center",
    });
  });

  it("パレットにない値は、そのまま使う", () => {
    expect(resolveTextStyle({ color: "#123456", fontSize: "1.5rem" }, palettes)).toEqual({
      color: "#123456",
      fontSize: "1.5rem",
    });
  });

  it("color を文字の色にしないときは、color を使わない", () => {
    expect(resolveTextStyle({ color: "red" }, palettes, { isTextColor: false })).toEqual({});
  });

  it("align は、left、center、right だけ", () => {
    expect(resolveTextStyle({ align: "justify" }, palettes)).toEqual({});
  });
});
