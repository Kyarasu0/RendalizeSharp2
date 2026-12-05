import { describe, expect, it } from "vitest";
import { parseArguments } from "./parseArguments";
import { parseMarkdown } from "./parseMarkdown";
import { parseSpec, parseSpecOrName, SpecError } from "./parseSpec";

describe("parseArguments", () => {
  it("位置引数と名前つきの引数を分ける", () => {
    expect(parseArguments("columns, 30%, color=red")).toEqual({
      positional: ["columns", "30%"],
      named: { color: "red" },
    });
  });

  it("引用符の中のカンマでは分けない", () => {
    expect(parseArguments('title="a, b", size=2').named).toEqual({
      title: "a, b",
      size: "2",
    });
  });

  it("空の引数は空の結果にする", () => {
    expect(parseArguments("")).toEqual({ positional: [], named: {} });
  });
});

describe("parseMarkdown", () => {
  it("先頭の key: value を meta にする", () => {
    const result = parseMarkdown("setting: Standard\n===\n# 見出し");
    expect(result.meta).toEqual({ setting: "Standard" });
    expect(result.pages).toHaveLength(1);
  });

  it("meta がなければ、先頭からページにする", () => {
    const result = parseMarkdown("# A\n===\n# B");
    expect(result.meta).toEqual({});
    expect(result.pages).toHaveLength(2);
  });

  it("ページのタイトルと Layout を取り出す", () => {
    const result = parseMarkdown("# はじめに\n\\Layout(columns, 30%, 70%)\n本文");
    const page = result.pages[0];
    expect(page.title).toBe("はじめに");
    expect(page.layout).toEqual({ name: "columns", ratios: ["30%", "70%"], options: {} });
    expect(page.regions[0].content).toBe("本文");
  });

  it("\\Page(title=hidden) で、ページごとの設定を読む", () => {
    const page = parseMarkdown("\\Page(title=hidden)\n本文").pages[0];
    expect(page.options).toEqual({ title: "hidden" });
    expect(page.regions[0].content).toBe("本文");
  });

  it("\\Layout の名前つきの引数(title=hidden)を読む", () => {
    const layout = parseMarkdown("\\Layout(columns, 30%, 70%, title=hidden)\n本文").pages[0].layout;
    expect(layout).toEqual({ name: "columns", ratios: ["30%", "70%"], options: { title: "hidden" } });
  });

  it("\\Page がなければ、設定は空にする", () => {
    expect(parseMarkdown("本文").pages[0].options).toEqual({});
  });

  it("--- で領域を分ける", () => {
    const result = parseMarkdown("左\n---\n右");
    expect(result.pages[0].regions.map((region) => region.content)).toEqual(["左", "右"]);
  });

  it("領域の先頭のカードと引数を取り出す", () => {
    const result = parseMarkdown("\\NormalCard(align=center)\n## 見出し");
    const region = result.pages[0].regions[0];
    expect(region.cardName).toBe("NormalCard");
    expect(region.cardProps).toEqual({ align: "center" });
    expect(region.content).toBe("## 見出し");
  });

  it("括弧のないカードも読む", () => {
    const region = parseMarkdown("\\NormalCard\n本文").pages[0].regions[0];
    expect(region.cardName).toBe("NormalCard");
    expect(region.cardProps).toEqual({});
  });

  it("本文中の \\名前(引数){本文} はカードにしない", () => {
    const region = parseMarkdown("\\mark(color=red){大事}").pages[0].regions[0];
    expect(region.cardName).toBeNull();
    expect(region.content).toBe("\\mark(color=red){大事}");
  });

  it("コードブロックの中の区切りでは分けない", () => {
    const result = parseMarkdown("```\n===\n---\n```");
    expect(result.pages).toHaveLength(1);
    expect(result.pages[0].regions).toHaveLength(1);
  });

  it("空のページは捨てる", () => {
    expect(parseMarkdown("# A\n===\n\n===\n# B").pages).toHaveLength(2);
  });
});

describe("parseSpec", () => {
  it("名前だけ、名前と引数のどちらも読む", () => {
    expect(parseSpec("Aurora")).toEqual({ name: "Aurora", props: {} });
    expect(parseSpec("ImageBackground(src=a.png, dim=40%)")).toEqual({
      name: "ImageBackground",
      props: { src: "a.png", dim: "40%" },
    });
  });

  it("読めない書き方は、エラーにする", () => {
    expect(() => parseSpec("1abc")).toThrow(SpecError);
  });

  it("parseSpecOrName は、読めないとき、書いたままの文字を名前にする", () => {
    expect(parseSpecOrName("???")).toEqual({ name: "???", props: {} });
  });

  it("コードブロックの中の # や \\Layout は、ページの設定にしない", () => {
    const { pages } = parseMarkdown("# 本物の題\n```md\n# 例の題\n\\Layout(columns, 50%, 50%)\n```");

    expect(pages[0].title).toBe("本物の題");
    expect(pages[0].layout).toBeNull();
    expect(pages[0].regions[0].content).toContain("# 例の題");
  });
});

describe("parseMarkdown(Title)", () => {
  it("## 以降は、Title にならない", () => {
    const { pages } = parseMarkdown("# 題名\n## 見出し");
    expect(pages[0].title).toBe("題名");
    expect(pages[0].regions[0].content).toBe("## 見出し");
  });

  it("#+ は、Title ではない", () => {
    expect(parseMarkdown("#+ 題名").pages[0].title).toBeNull();
  });
});

describe("領域の先頭の \\部品名", () => {
  it("〜Card でない部品は、Card の指定ではなく本文になる", () => {
    const region = parseMarkdown("\\Timeline(rows=6)").pages[0].regions[0];
    expect(region.cardName).toBeNull();
    expect(region.content).toBe("\\Timeline(rows=6)");
  });

  it("〜Card は、Card の指定になる", () => {
    expect(parseMarkdown("\\NormalCard(align=center)\n本文").pages[0].regions[0].cardName).toBe("NormalCard");
  });
});
