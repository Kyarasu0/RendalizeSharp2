import { describe, expect, it } from "vitest";
import { buildPageStyle, computePptxSize, computeSlideSize, toFileName } from "./exportLayout";

describe("exportLayout", () => {
  it("固定の幅から、縦横比に合わせた高さを出す", () => {
    expect(computeSlideSize({ width: 16, height: 9 }, 960)).toEqual({ width: 960, height: 540 });
    expect(computeSlideSize({ width: 4, height: 3 }, 960)).toEqual({ width: 960, height: 720 });
  });

  it("印刷の1ページを、スライド1枚の大きさにする(余白なし)", () => {
    expect(buildPageStyle({ width: 960, height: 540 })).toBe("@page { size: 960px 540px; margin: 0; }");
  });

  it("ファイルの名前に使えない文字を、_ にする", () => {
    expect(toFileName('a/b:c"d', "pdf")).toBe("a_b_c_d.pdf");
    expect(toFileName(null, "pptx")).toBe("rendalize.pptx");
    expect(toFileName("  ", "pdf")).toBe("rendalize.pdf");
  });

  it("PPTX の1枚は、幅 10 インチで、高さは縦横比に合わせる", () => {
    expect(computePptxSize({ width: 16, height: 9 })).toEqual({ width: 10, height: 5.625 });
    expect(computePptxSize({ width: 4, height: 3 })).toEqual({ width: 10, height: 7.5 });
  });
});
