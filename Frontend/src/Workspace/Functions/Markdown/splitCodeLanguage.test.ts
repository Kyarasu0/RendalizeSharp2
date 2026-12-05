import { describe, expect, it } from "vitest";
import { parseJsonText } from "./parseJsonText";
import { splitCodeLanguage } from "./splitCodeLanguage";

describe("splitCodeLanguage", () => {
  it("最初の行が言語の名前のとき、言語とコードに分ける", () => {
    expect(splitCodeLanguage("js\nconst a = 1;\n")).toEqual({ language: "js", code: "const a = 1;" });
  });

  it("言語がないとき(```のすぐあとが改行)は、全部がコード", () => {
    expect(splitCodeLanguage("\nconst a = 1;\n")).toEqual({ language: null, code: "const a = 1;" });
  });

  it("1行に書いたときは、全部がコード", () => {
    expect(splitCodeLanguage("x")).toEqual({ language: null, code: "x" });
  });
});

describe("parseJsonText", () => {
  it("配列を読む", () => {
    expect(parseJsonText('[{"a":1}]')).toEqual({ ok: true, data: [{ a: 1 }] });
  });

  it("[ ] で挟んだ中身だけのときは、[ ] を足して読む", () => {
    expect(parseJsonText('{"a":1},{"a":2}')).toEqual({ ok: true, data: [{ a: 1 }, { a: 2 }] });
  });

  it("読めないときは、エラー", () => {
    expect(parseJsonText("{")).toMatchObject({ ok: false });
  });
});
