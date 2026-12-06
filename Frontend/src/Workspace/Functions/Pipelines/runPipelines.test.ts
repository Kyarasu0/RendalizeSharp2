import { describe, expect, it } from "vitest";
import type { LineRule, WrapRule } from "../../../Core/Types";
import { runPipelines } from "./runPipelines";

const lineRules: LineRule[] = [
  { marker: "## ", component: "h1", group: false, props: { fontSize: "heading" } },
  { marker: "### ", component: "h2", group: false, props: {} },
  { marker: "- ", component: "CheckList", group: true, props: {} },
  { marker: "+ ", component: "IconList", group: true, props: { icon: "Rocket" } },
];

const wrapRules: WrapRule[] = [
  { open: "==", close: "==", component: "Marker", props: { color: "yellow" }, block: false },
  { open: "<<", close: ">>", component: "Marker", props: { color: "red" }, block: false },
  { open: "r<", close: ">", component: "Marker", props: { color: "blue" }, block: false },
];

const blockRules: WrapRule[] = [
  { open: "```", close: "```", component: "CodeBlock", props: {}, block: true },
  { open: "time|", close: "|", component: "Timeline", props: { rows: "3" }, block: true },
  { open: "[[", close: "]]", component: "ProjectsList", props: {}, block: true },
];

const run = (content: string, rules = { lineRules, wrapRules }) => runPipelines(content, rules);

describe("行頭型(line)", () => {
  it("記号 + 空白で始まる行を、コンポーネントにする", () => {
    expect(run("## 見出し")).toMatchObject([
      { kind: "component", name: "h1", props: { fontSize: "heading" }, children: [{ kind: "text", text: "見出し" }] },
    ]);
  });

  it("長い記号を先に判定する", () => {
    expect(run("### 小見出し")).toMatchObject([{ name: "h2" }]);
  });

  it("group の記号が続く行を、1つにまとめる", () => {
    const [list] = run("- A\n- B");
    expect(list).toMatchObject({ name: "CheckList" });
    expect(list.kind === "component" && list.items).toHaveLength(2);
  });

  it("記号ごとに決めた引数を、コンポーネントに渡す", () => {
    expect(run("+ A\n+ B")).toMatchObject([{ name: "IconList", props: { icon: "Rocket" } }]);
  });

  it("空行で、まとまりを区切る", () => {
    expect(run("- A\n\n- B")).toHaveLength(2);
  });

  it("どの記号にも当たらない行は、段落にする", () => {
    expect(run("ふつうの文章")).toMatchObject([
      { name: "Paragraph", children: [{ kind: "text", text: "ふつうの文章" }] },
    ]);
  });

  it("記号の前の \\ で、ただの文章にする", () => {
    expect(run("\\## 見出しではない")).toMatchObject([
      { name: "Paragraph", children: [{ kind: "text", text: "## 見出しではない" }] },
    ]);
  });

  it("# は、行頭型の記号にならない(Title は、md を分ける層が読む)", () => {
    expect(run("# 題名")).toMatchObject([{ name: "Paragraph" }]);
  });
});

describe("挟み型(wrap)", () => {
  it("開始と終了で挟んだ部分を、コンポーネントにする", () => {
    expect(run("これは==大事==です")).toMatchObject([
      {
        name: "Paragraph",
        children: [
          { kind: "text", text: "これは" },
          { name: "Marker", props: { color: "yellow" }, children: [{ kind: "text", text: "大事" }] },
          { kind: "text", text: "です" },
        ],
      },
    ]);
  });

  it("開始と終了が違う記号の入れ子を、対応させる", () => {
    const [paragraph] = run("<<a <<b>> c>>");
    expect(paragraph).toMatchObject({
      children: [
        {
          name: "Marker",
          props: { color: "red" },
          children: [
            { kind: "text", text: "a " },
            { name: "Marker", children: [{ kind: "text", text: "b" }] },
            { kind: "text", text: " c" },
          ],
        },
      ],
    });
  });

  it("英字を含む開始記号は、単語の途中では当てはまらない", () => {
    expect(run("your<x>")).toMatchObject([{ children: [{ kind: "text", text: "your<x>" }] }]);
    expect(run("a r<x>")).toMatchObject([
      { children: [{ kind: "text" }, { name: "Marker", props: { color: "blue" } }] },
    ]);
  });

  it("閉じ記号がない開始記号は、ただの文字にする", () => {
    expect(run("==x")).toMatchObject([{ children: [{ kind: "text", text: "==x" }] }]);
  });

  it("中身の前後に空白があるときは、記号として扱わない", () => {
    expect(run("a == b == c")).toMatchObject([{ children: [{ kind: "text", text: "a == b == c" }] }]);
  });

  it("記号の前の \\ で、ただの文字にする", () => {
    expect(run("\\==x==")).toMatchObject([{ children: [{ kind: "text", text: "==x==" }] }]);
  });

  it("\\\\ は \\ 1つにする", () => {
    expect(run("a\\\\b")).toMatchObject([{ children: [{ kind: "text", text: "a\\b" }] }]);
  });

  it("インラインコードの中は、変換しない", () => {
    expect(run("`==x==`")).toMatchObject([{ children: [{ kind: "text", text: "`==x==`" }] }]);
  });

  it("行頭型の中でも、挟み型を使える", () => {
    expect(run("## ==大事==な話")).toMatchObject([
      { name: "h1", children: [{ name: "Marker" }, { kind: "text", text: "な話" }] },
    ]);
  });
});

describe("\\n(改行)", () => {
  it("\\n を、LineBreak にする", () => {
    expect(run("1行目\\n2行目")).toMatchObject([
      {
        children: [
          { kind: "text", text: "1行目" },
          { name: "LineBreak" },
          { kind: "text", text: "2行目" },
        ],
      },
    ]);
  });

  it("リストの項目の中でも、使える", () => {
    expect(run("- a\\nb")).toMatchObject([{ name: "CheckList", items: [[{ text: "a" }, { name: "LineBreak" }, { text: "b" }]] }]);
  });

  it("\\name(引数) のように、部品の呼び出しとして読めるものは、改行にしない", () => {
    expect(run("\\name(x=1)")).toMatchObject([{ children: [{ name: "name", props: { x: "1" } }] }]);
  });

  it("\\n のあとに文字が続いても、改行になる", () => {
    expect(run("\\nabc")).toMatchObject([
      { children: [{ name: "LineBreak" }, { kind: "text", text: "abc" }] },
    ]);
  });

  it("\\\\n は、\\ と n という文字にする(改行にしない)", () => {
    expect(run("a\\\\nb")).toMatchObject([{ children: [{ kind: "text", text: "a\\nb" }] }]);
  });

  it("インラインコードの中は、改行にしない", () => {
    expect(run("`a\\nb`")).toMatchObject([{ children: [{ kind: "text", text: "`a\\nb`" }] }]);
  });
});

const runBlock = (content: string) => run(content, { lineRules, wrapRules: [...wrapRules, ...blockRules] });

describe("複数行の挟み型(wrap の block)", () => {
  it("``` で挟んだ中身を、変換せずに、1つの本文にする", () => {
    expect(runBlock("```md\n===\n- a\n\n## b\n```")).toMatchObject([
      { name: "CodeBlock", props: {}, children: [{ kind: "text", text: "md\n===\n- a\n\n## b\n" }] },
    ]);
  });

  it("前後の行は、ふつうに変換する", () => {
    expect(runBlock("## 見出し\n```\n## 中\n```\n- 項目")).toMatchObject([
      { name: "h1" },
      { name: "CodeBlock", children: [{ text: "\n## 中\n" }] },
      { name: "CheckList" },
    ]);
  });

  it("記号ごとの引数を渡す(time| と |)", () => {
    expect(runBlock('time|\n[{"year":"2020","label":"a"}]\n|')).toMatchObject([
      { name: "Timeline", props: { rows: "3" }, children: [{ text: '\n[{"year":"2020","label":"a"}]\n' }] },
    ]);
  });

  it("[[ と ]] で、中の括弧を数えて挟む", () => {
    expect(runBlock('[[\n{"name":"a","members":["x"]}\n]]')).toMatchObject([
      { name: "ProjectsList", children: [{ text: '\n{"name":"a","members":["x"]}\n' }] },
    ]);
  });

  it("閉じていないときは、ふつうの文章にする", () => {
    expect(runBlock("```\nabc")).toMatchObject([{ name: "Paragraph" }]);
  });

  it("開始記号の前の \\ で、ただの文章にする", () => {
    expect(runBlock("\\```\nabc\n```")).toMatchObject([{ name: "Paragraph" }]);
  });

  it("block の記号は、文の途中では挟み型にならない", () => {
    expect(runBlock("a [注意] b")).toMatchObject([
      { name: "Paragraph", children: [{ kind: "text", text: "a [注意] b" }] },
    ]);
  });

  it("[[ にしてあるので、行頭の md のリンクは、ふつうに読む", () => {
    expect(runBlock("[文字](https://example.com)")).toMatchObject([{ name: "Paragraph" }]);
  });

  it("行頭が [ だけの挟み型は、md のリンクとぶつかるので、エラーにする", () => {
    const rules = { lineRules, wrapRules: [{ open: "[", close: "]", component: "X", props: {}, block: true }] };
    expect(run("[文字](https://example.com)", rules)).toMatchObject([
      { name: "RenderError", props: { message: expect.stringContaining("[") } },
    ]);
  });

  it("文の途中の挟み型の記号が、md の記法とぶつかるときも、エラーにする", () => {
    const rules = { lineRules, wrapRules: [{ open: "[", close: "]", component: "X", props: {}, block: false }] };
    expect(run("a [文字](https://example.com) b", rules)).toMatchObject([
      { name: "Paragraph", children: [{ kind: "text" }, { name: "RenderError" }, { kind: "text" }] },
    ]);
  });
});

describe("\\名前(引数){本文}", () => {
  it("名前と引数と本文を読む", () => {
    expect(run("\\Marker(color=red){大事}")).toMatchObject([
      {
        children: [
          { name: "Marker", props: { color: "red" }, children: [{ kind: "text", text: "大事" }] },
        ],
      },
    ]);
  });

  it("本文の中に、波括弧の入れ子を書ける", () => {
    expect(run("\\Marker(color=red){a \\Marker(color=blue){b}}")).toMatchObject([
      {
        children: [
          {
            name: "Marker",
            children: [
              { kind: "text", text: "a " },
              { name: "Marker", props: { color: "blue" } },
            ],
          },
        ],
      },
    ]);
  });

  it("本文の \\} は、} という文字にする", () => {
    expect(run("\\Marker(){a\\}b}")).toMatchObject([
      { children: [{ name: "Marker", children: [{ kind: "text", text: "a}b" }] }] },
    ]);
  });

  it("本文は省略できる(\\名前(引数))", () => {
    expect(run("\\Timeline(json=a.json, rows=3)")).toMatchObject([
      { children: [{ name: "Timeline", props: { json: "a.json", rows: "3" }, children: [] }] },
    ]);
  });

  it("引数は省略できる(\\名前{本文})", () => {
    expect(run("\\Stack{一 ::: 二}")).toMatchObject([
      { children: [{ name: "Stack", props: {}, children: [{ kind: "text", text: "一 ::: 二" }] }] },
    ]);
  });

  it("引数も本文もない \\名前 は、ただの文字にする", () => {
    expect(run("\\Timeline です")).toMatchObject([
      { children: [{ kind: "text", text: "\\Timeline です" }] },
    ]);
  });

  it("閉じていないときは、ただの文字にする", () => {
    expect(run("\\Marker(color=red){x")).toMatchObject([
      { children: [{ kind: "text", text: "\\Marker(color=red){x" }] },
    ]);
  });
});

describe("表(|)", () => {
  const tableRules: LineRule[] = [{ marker: "| ", component: "Table", group: true, props: {} }];

  it("区切りの行(|---|)も、同じ表にまとめる", () => {
    const nodes = run("| a | b |\n|---|---:|\n| 1 | 2 |", { lineRules: tableRules, wrapRules: [] });

    expect(nodes).toHaveLength(1);
    expect(nodes[0]).toMatchObject({ kind: "component", name: "Table" });
    expect(nodes[0].kind === "component" ? nodes[0].items : null).toHaveLength(3);
  });

  it("空行で、別の表に分ける", () => {
    expect(run("| a |\n\n| b |", { lineRules: tableRules, wrapRules: [] })).toHaveLength(2);
  });
});

describe("数式($$)", () => {
  const mathRules: WrapRule[] = [
    { open: "$$", close: "$$", component: "Math", props: { mode: "display" }, block: true },
    { open: "$$", close: "$$", component: "Math", props: { mode: "inline" }, block: false, isRaw: true },
  ];
  const mathRun = (content: string) => runPipelines(content, { lineRules: [], wrapRules: mathRules });
  const textOf = (node: unknown) =>
    (node as { children: { text: string }[] }).children.map((child) => child.text).join("");

  it("行だけで書くと、中の文字を変換せずに、表示用の数式にする", () => {
    const [node] = mathRun("$$x_1 \\nabla *a*$$");

    expect(node).toMatchObject({ kind: "component", name: "Math", props: { mode: "display" } });
    expect(textOf(node)).toBe("x_1 \\nabla *a*");
  });

  it("複数行も、1つの数式にする", () => {
    const [node] = mathRun("$$\n\\frac{a}{b}\n$$");

    expect(node).toMatchObject({ name: "Math", props: { mode: "display" } });
    expect(textOf(node).trim()).toBe("\\frac{a}{b}");
  });

  it("文章の途中に書くと、文字と同じ行の数式にする(\\n や * も、そのまま)", () => {
    const [paragraph] = mathRun("式 $$a_1 \\nabla *b*$$ です");
    const children = (paragraph as { children: unknown[] }).children;

    expect(children).toMatchObject([
      { kind: "text", text: "式 " },
      { name: "Math", props: { mode: "inline" } },
      { kind: "text", text: " です" },
    ]);
    expect(textOf(children[1])).toBe("a_1 \\nabla *b*");
  });
});
