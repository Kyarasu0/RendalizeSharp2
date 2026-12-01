import { describe, expect, it } from "vitest";
import type { LineRule, WrapRule } from "../../../Core/Types";
import { runPipelines } from "./runPipelines";

const lineRules: LineRule[] = [
  { marker: "# ", component: "LineTitle", group: false, props: {} },
  { marker: "## ", component: "SubTitle", group: false, props: {} },
  { marker: "- ", component: "CheckList", group: true, props: {} },
  { marker: "+ ", component: "IconList", group: true, props: { icon: "Rocket" } },
];

const wrapRules: WrapRule[] = [
  { open: "==", close: "==", component: "Marker", props: { color: "yellow" } },
  { open: "<<", close: ">>", component: "Marker", props: { color: "red" } },
  { open: "r<", close: ">", component: "Marker", props: { color: "blue" } },
];

const run = (content: string, rules = { lineRules, wrapRules }) => runPipelines(content, rules);

describe("行頭型(line)", () => {
  it("記号 + 空白で始まる行を、コンポーネントにする", () => {
    expect(run("# 見出し")).toMatchObject([
      { kind: "component", name: "LineTitle", children: [{ kind: "text", text: "見出し" }] },
    ]);
  });

  it("長い記号を先に判定する", () => {
    expect(run("## 小見出し")).toMatchObject([{ name: "SubTitle" }]);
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
    expect(run("\\# 見出しではない")).toMatchObject([
      { name: "Paragraph", children: [{ kind: "text", text: "# 見出しではない" }] },
    ]);
  });

  it("コードブロックの中は、変換しない", () => {
    expect(run("```\n# 見出しではない\n```")).toMatchObject([
      { name: "CodeBlock", props: {}, children: [{ kind: "text", text: "# 見出しではない" }] },
    ]);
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
    expect(run("# ==大事==な話")).toMatchObject([
      { name: "LineTitle", children: [{ name: "Marker" }, { kind: "text", text: "な話" }] },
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

describe("コードブロック", () => {
  it("言語を props に、中身を本文にする", () => {
    expect(run("```md\n===\n- a\n```")).toMatchObject([
      { name: "CodeBlock", props: { language: "md" }, children: [{ kind: "text", text: "===\n- a" }] },
    ]);
  });

  it("閉じていないときは、最後の行まで", () => {
    expect(run("```\nabc")).toMatchObject([
      { name: "CodeBlock", children: [{ kind: "text", text: "abc" }] },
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
