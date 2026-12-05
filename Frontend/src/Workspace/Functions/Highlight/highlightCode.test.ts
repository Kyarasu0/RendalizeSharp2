import { describe, expect, it } from "vitest";
import { highlightCode } from "./highlightCode";

const types = (code: string, language: string) =>
  highlightCode(code, language)
    .filter((token) => token.type !== "plain")
    .map((token) => [token.text, token.type]);

describe("highlightCode", () => {
  it("bash: コメント、コマンド、フラグ、文字列、変数に分ける", () => {
    expect(types('# 起動\n$ ./start.sh --port 5173 "a b" $HOME', "bash")).toEqual([
      ["# 起動", "comment"],
      ["$ ", "operator"],
      ["./start.sh", "command"],
      ["--port", "flag"],
      ["5173", "number"],
      ['"a b"', "string"],
      ["$HOME", "variable"],
    ]);
  });

  it("bash: | のあとと、\\ で続く行の単語は、コマンドか引数かを見分ける", () => {
    expect(types("cat a.txt | grep -n x", "bash")).toEqual([
      ["cat", "command"],
      ["|", "operator"],
      ["grep", "command"],
      ["-n", "flag"],
    ]);
    expect(types("python \\\n  tools/x.py --learn", "bash")).toEqual([
      ["python", "command"],
      ["\\", "operator"],
      ["--learn", "flag"],
    ]);
  });

  it("bash: FOO=bar のあとも、コマンドの位置のまま", () => {
    expect(types("PYTHONPATH=. .venv/bin/python x.py", "bash")).toEqual([
      ["PYTHONPATH=", "variable"],
      [".venv/bin/python", "command"],
    ]);
  });

  it("文字を足したり落としたりしない", () => {
    const code = '$ PYTHONPATH=. .venv/bin/python \\\n    tools/fake.py --learn # 注\n' + "echo 'a' && ls | wc -l";
    expect(highlightCode(code, "bash").map((token) => token.text).join("")).toBe(code);
    const script = 'const a = "x"; // c\nreturn 1;';
    expect(highlightCode(script, "ts").map((token) => token.text).join("")).toBe(script);
  });

  it("js: 予約語、文字列、数、コメントに分ける", () => {
    expect(types('const a = "x"; // c', "ts")).toEqual([
      ["const", "keyword"],
      ['"x"', "string"],
      ["// c", "comment"],
    ]);
  });

  it("知らない言語は、色をつけない", () => {
    expect(highlightCode("abc", "cobol")).toEqual([{ text: "abc", type: "plain" }]);
    expect(highlightCode("abc", null)).toEqual([{ text: "abc", type: "plain" }]);
  });
});
