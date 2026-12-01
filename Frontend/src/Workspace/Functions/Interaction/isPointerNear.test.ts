import { describe, expect, it } from "vitest";
import { isPointerNear } from "./isPointerNear";

const box = { left: 100, top: 100, right: 200, bottom: 140 };

describe("isPointerNear", () => {
  it("枠の中は、近いとする", () => {
    expect(isPointerNear(box, 150, 120, 0)).toBe(true);
  });

  it("枠から margin 以内なら、近いとする", () => {
    expect(isPointerNear(box, 250, 120, 60)).toBe(true);
    expect(isPointerNear(box, 150, 60, 50)).toBe(true);
  });

  it("margin より遠いと、近くないとする", () => {
    expect(isPointerNear(box, 300, 120, 60)).toBe(false);
    expect(isPointerNear(box, 150, 300, 60)).toBe(false);
  });
});
