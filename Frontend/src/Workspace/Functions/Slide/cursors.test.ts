import { describe, expect, it } from "vitest";
import { selectCursorOptions } from "./cursors";

const registered = ["TapRipple", "Laser", "Marker"];
const hoverOnly = new Set(["Laser"]);

describe("selectCursorOptions", () => {
  it("カンマ区切りの名前から、登録されたものを、書いた順に選ぶ", () => {
    expect(selectCursorOptions("Marker, TapRipple, Unknown", registered, hoverOnly, true)).toEqual([
      "Marker",
      "TapRipple",
    ]);
  });

  it("タッチの画面(hover できない)では、hover が前提のものを除く", () => {
    expect(selectCursorOptions("TapRipple, Laser, Marker", registered, hoverOnly, false)).toEqual([
      "TapRipple",
      "Marker",
    ]);
  });

  it("同じ名前は、1つにする。書いていないときは、空にする", () => {
    expect(selectCursorOptions("Laser, Laser", registered, hoverOnly, true)).toEqual(["Laser"]);
    expect(selectCursorOptions(undefined, registered, hoverOnly, true)).toEqual([]);
  });
});
