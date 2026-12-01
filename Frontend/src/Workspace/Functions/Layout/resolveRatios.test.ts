import { describe, expect, it } from "vitest";
import { resolveRatios } from "./resolveRatios";

describe("resolveRatios", () => {
  it("比率の数と領域の数が合うとき、そのまま使う", () => {
    expect(resolveRatios(["30%", "60%", "10%"], 3)).toEqual({ ratios: [30, 60, 10], warning: null });
  });

  it("比率を書いていなければ、等分にする", () => {
    expect(resolveRatios([], 4)).toEqual({ ratios: [25, 25, 25, 25], warning: null });
  });

  it("小数の比率も使える", () => {
    expect(resolveRatios(["33.3%", "66.7%"], 2).ratios).toEqual([33.3, 66.7]);
  });

  it("数が合わないときは、警告して等分にする", () => {
    const result = resolveRatios(["30%", "70%"], 3);
    expect(result.ratios).toHaveLength(3);
    expect(result.warning).toContain("等分");
  });

  it("合計が 100% でないときは、警告して等分にする", () => {
    const result = resolveRatios(["30%", "60%"], 2);
    expect(result.ratios).toEqual([50, 50]);
    expect(result.warning).toContain("90%");
  });

  it("% で書かれていないときは、警告して等分にする", () => {
    const result = resolveRatios(["30", "70"], 2);
    expect(result.ratios).toEqual([50, 50]);
    expect(result.warning).not.toBeNull();
  });
});
