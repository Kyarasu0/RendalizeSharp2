import { describe, expect, it } from "vitest";
import { isPortraitNarrow } from "./isPortraitNarrow";

describe("isPortraitNarrow", () => {
  it("幅が狭くて縦長なら、縦持ちのスマホ", () => {
    expect(isPortraitNarrow(390, 844)).toBe(true);
  });

  it("横向きや、広い画面は、対象にしない", () => {
    expect(isPortraitNarrow(844, 390)).toBe(false);
    expect(isPortraitNarrow(800, 1200)).toBe(false);
  });
});
