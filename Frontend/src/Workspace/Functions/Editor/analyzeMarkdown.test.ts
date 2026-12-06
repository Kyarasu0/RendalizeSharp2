import { describe, expect, it } from "vitest";
import { analyzeMarkdown } from "./analyzeMarkdown";

const analyze = (text: string) => analyzeMarkdown(text, { shouldSplitPages: true });
const typesOf = (text: string, lineIndex: number) => analyze(text)[lineIndex].tokens.map((token) => token.type);

describe("analyzeMarkdown", () => {
  it("=== で、ページ番号が1つ進む(最初の === より前は 0)", () => {
    const infos = analyze("title: a\n===\n# 一\n---\n本文\n===\n# 二");

    expect(infos.map((info) => info.page)).toEqual([0, 1, 1, 1, 1, 2, 2]);
    expect(infos.map((info) => info.kind)).toEqual([
      "normal",
      "pageBreak",
      "normal",
      "regionBreak",
      "normal",
      "pageBreak",
      "normal",
    ]);
  });

  it("=== を消すと、ページがつながる", () => {
    const infos = analyze("# 一\n本文\n# 二");

    expect(infos.every((info) => info.page === 0)).toBe(true);
  });

  it("見出しは、行全体", () => {
    expect(analyze("## 小見出し")[0].tokens[0]).toEqual({ from: 0, to: 7, type: "heading" });
  });

  it("\\Name(args){ を、名前、引数、かっこに分ける", () => {
    const [name, args, brace] = analyze("\\NormalCard(a=1){")[0].tokens;

    expect(name).toEqual({ from: 0, to: 11, type: "call" });
    expect(args).toEqual({ from: 11, to: 16, type: "args" });
    expect(brace).toEqual({ from: 16, to: 17, type: "brace" });
  });

  it("行頭の記号と、囲みを見分ける", () => {
    expect(typesOf("- ==大事==", 0)).toEqual(["listMarker", "wrap", "wrap"]);
    expect(typesOf(":Rocket: です", 0)).toEqual(["wrap"]);
  });

  it("表の行頭の | も、記号の色になる(区切りの |---| も)", () => {
    expect(typesOf("| 名前 | 年齢 |", 0)[0]).toBe("listMarker");
    expect(typesOf("|---|---|", 0)[0]).toBe("listMarker");
  });

  it("バックスラッシュで、記号をそのまま出す書き方は、escape", () => {
    expect(typesOf("\\# 見出しではない", 0)).toEqual(["escape"]);
  });

  it("インラインコードの中は、コードとして、中を読まない", () => {
    expect(typesOf("`\\Layout(columns)`", 0)).toEqual(["code"]);
  });

  it("コードブロックの中は、全部コード", () => {
    const infos = analyze("```\n# これは見出しではない\n```");

    expect(infos.map((info) => info.tokens[0].type)).toEqual(["code", "code", "code"]);
  });

  it("先頭の設定(title: など)は、最初の === より前だけ", () => {
    expect(typesOf("title: 紹介\n===\ntitle: これは本文", 0)).toEqual(["metaKey"]);
    expect(typesOf("title: 紹介\n===\ntitle: これは本文", 2)).toEqual([]);
  });

  it("Setting では、=== も --- も、区切りにしない", () => {
    const infos = analyzeMarkdown("===\n---", { shouldSplitPages: false });

    expect(infos.map((info) => info.kind)).toEqual(["normal", "normal"]);
  });

  it("Setting では、wrap の「```,```: CodeBlock」の行が、コードブロックの始まりにならない", () => {
    const infos = analyzeMarkdown("```,```: CodeBlock(block)\n[[,]]: ProjectsList(block)\ntime|,|: Timeline(block)", {
      shouldSplitPages: false,
    });

    expect(infos.map((info) => info.kind)).toEqual(["normal", "normal", "normal"]);
    expect(infos[1].tokens).toContainEqual({ from: 0, to: 6, type: "metaKey" });
    expect(infos[2].tokens).toContainEqual({ from: 0, to: 8, type: "metaKey" });
  });

  it("md では、3つのバッククォートだけの行が、コードブロックの区切り", () => {
    const infos = analyzeMarkdown("```js\n---\n```\n---", { shouldSplitPages: true });

    expect(infos.map((info) => info.kind)).toEqual(["fence", "normal", "fence", "regionBreak"]);
  });

  it("Setting では、「項目: 値」の項目と、部品の名前と引数に色を付ける", () => {
    const infos = analyzeMarkdown("cursor: TapRipple, Laser\n-: CheckList(group, icon=Star)\n==,==: Marker(color=yellow)", {
      shouldSplitPages: false,
    });

    expect(infos[0].tokens).toContainEqual({ from: 0, to: 7, type: "metaKey" });
    expect(infos[1].tokens).toContainEqual({ from: 0, to: 2, type: "metaKey" });
    expect(infos[1].tokens).toContainEqual({ from: 3, to: 12, type: "call" });
    expect(infos[1].tokens).toContainEqual({ from: 12, to: 30, type: "args" });
    expect(infos[2].tokens).toContainEqual({ from: 0, to: 6, type: "metaKey" });
  });

  it("md(ページに分ける)では、この色付けはしない", () => {
    const infos = analyzeMarkdown("===\n普通の文章: です", { shouldSplitPages: true });

    expect(infos[1].tokens.filter((token) => token.type === "call")).toEqual([]);
  });
});
