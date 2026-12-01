import { describe, expect, it } from "vitest";
import { applySlideCommand, resolveSlideKey } from "./moveSlide";
import { isScreenAspect, parseAspectRatio } from "./parseAspectRatio";
import { shouldShowPageNumber } from "./pageNumber";

describe("isScreenAspect", () => {
  it("screen、fit、画面いっぱい を、画面いっぱいとして読む", () => {
    expect(isScreenAspect("screen")).toBe(true);
    expect(isScreenAspect(" Fit ")).toBe(true);
    expect(isScreenAspect("画面いっぱい")).toBe(true);
  });

  it("縦横比や、書いていないときは、画面いっぱいにしない", () => {
    expect(isScreenAspect("16:9")).toBe(false);
    expect(isScreenAspect(undefined)).toBe(false);
  });

  it("画面いっぱいのときの書き出しは、16:9 になる", () => {
    expect(parseAspectRatio("screen")).toEqual({ width: 16, height: 9 });
  });
});

describe("parseAspectRatio", () => {
  it("16:9 や 4:3 を読む", () => {
    expect(parseAspectRatio("16:9")).toEqual({ width: 16, height: 9 });
    expect(parseAspectRatio(" 4 : 3 ")).toEqual({ width: 4, height: 3 });
  });

  it("書き方が違うとき、書いていないときは、16:9 にする", () => {
    expect(parseAspectRatio("wide")).toEqual({ width: 16, height: 9 });
    expect(parseAspectRatio(undefined)).toEqual({ width: 16, height: 9 });
    expect(parseAspectRatio("0:9")).toEqual({ width: 16, height: 9 });
  });
});

describe("resolveSlideKey", () => {
  it("次へ進むキー、前へ戻るキーを、操作にする", () => {
    expect(resolveSlideKey("ArrowRight")).toEqual({ kind: "move", delta: 1 });
    expect(resolveSlideKey(" ")).toEqual({ kind: "move", delta: 1 });
    expect(resolveSlideKey("ArrowLeft")).toEqual({ kind: "move", delta: -1 });
  });

  it("Home と End で、最初と最後に飛ぶ", () => {
    expect(resolveSlideKey("Home")).toEqual({ kind: "jump", to: "first" });
    expect(resolveSlideKey("End")).toEqual({ kind: "jump", to: "last" });
  });

  it("関係のないキーは、null にする", () => {
    expect(resolveSlideKey("a")).toBeNull();
  });
});

describe("applySlideCommand", () => {
  it("ページを進める、戻す", () => {
    expect(applySlideCommand(1, { kind: "move", delta: 1 }, 5)).toBe(2);
    expect(applySlideCommand(1, { kind: "move", delta: -1 }, 5)).toBe(0);
  });

  it("最初と最後の外には出ない", () => {
    expect(applySlideCommand(0, { kind: "move", delta: -1 }, 5)).toBe(0);
    expect(applySlideCommand(4, { kind: "move", delta: 1 }, 5)).toBe(4);
  });

  it("最初と最後に飛ぶ", () => {
    expect(applySlideCommand(2, { kind: "jump", to: "first" }, 5)).toBe(0);
    expect(applySlideCommand(2, { kind: "jump", to: "last" }, 5)).toBe(4);
  });

  it("ページが0のときも、0 を返す", () => {
    expect(applySlideCommand(0, { kind: "move", delta: 1 }, 0)).toBe(0);
  });
});

describe("shouldShowPageNumber", () => {
  it("pageNumber が on のとき、出す", () => {
    expect(shouldShowPageNumber({ pageNumber: "on" }, 0)).toBe(true);
    expect(shouldShowPageNumber({ pageNumber: "on" }, 3)).toBe(true);
  });

  it("pageNumber が on でないとき、出さない", () => {
    expect(shouldShowPageNumber({}, 1)).toBe(false);
    expect(shouldShowPageNumber({ pageNumber: "off" }, 1)).toBe(false);
  });

  it("pageNumberOnFirstPage が off のとき、最初のページだけ出さない", () => {
    const setting = { pageNumber: "on", pageNumberOnFirstPage: "off" };
    expect(shouldShowPageNumber(setting, 0)).toBe(false);
    expect(shouldShowPageNumber(setting, 1)).toBe(true);
  });
});
