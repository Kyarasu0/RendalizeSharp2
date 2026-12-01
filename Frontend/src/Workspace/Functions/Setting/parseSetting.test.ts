import { describe, expect, it } from "vitest";
import { parseTables } from "../Markdown/parseTables";
import { parseSetting, SettingParseError } from "./parseSetting";

const SETTING = `# Setting: Standard

## theme
| 項目 | 使うもの |
|---|---|
| background | Aurora |
| colorPalette | Standard |

## slide
| 項目 | 値 |
|---|---|
| aspectRatio | 16:9 |

## keys
| キー | Effect |
|---|---|
| 1 | DrumRoll |

## line
| 記号 | コンポーネント | まとめる |
|---|---|---|
| \`# \` | LineTitle | | |
| \`- \` | CheckList | ○ | |
| \`+ \` | IconList | ○ | icon=Rocket, color=red |

## wrap
| 開始 | 終了 | コンポーネント | 引数 |
|---|---|---|---|
| \`==\` | \`==\` | Marker | color=yellow |
| \`<<\` | \`>>\` | Marker | color=red, size=large |
`;

describe("parseTables", () => {
  it("見出しごとの表の行を、行番号つきで読む", () => {
    const { title, sections } = parseTables("# 題名\n\n## a\n| x | y |\n|---|---|\n| 1 | 2 |");
    expect(title).toBe("題名");
    expect(sections.a).toEqual([{ cells: ["1", "2"], line: 6 }]);
  });

  it("\\| を | という文字にする", () => {
    const { sections } = parseTables("## a\n| x | y |\n|---|---|\n| a\\|b | c |");
    expect(sections.a[0].cells).toEqual(["a|b", "c"]);
  });

  it("バッククォートで囲むと、前後の空白を残す", () => {
    const { sections } = parseTables("## a\n| x |\n|---|\n| `# ` |");
    expect(sections.a[0].cells).toEqual(["# "]);
  });
});

describe("parseSetting", () => {
  const setting = parseSetting(SETTING);

  it("名前を読む", () => {
    expect(setting.name).toBe("Standard");
  });

  it("theme、slide、keys を、項目と値にする", () => {
    expect(setting.theme).toEqual({ background: "Aurora", colorPalette: "Standard" });
    expect(setting.slide).toEqual({ aspectRatio: "16:9" });
    expect(setting.keys).toEqual({ "1": "DrumRoll" });
  });

  it("行頭型の記号と、まとめるかどうかを読む", () => {
    expect(setting.lineRules).toEqual([
      { marker: "# ", component: "LineTitle", group: false, props: {} },
      { marker: "- ", component: "CheckList", group: true, props: {} },
      { marker: "+ ", component: "IconList", group: true, props: { icon: "Rocket", color: "red" } },
    ]);
  });

  it("挟み型の記号と、引数を読む", () => {
    expect(setting.wrapRules).toEqual([
      { open: "==", close: "==", component: "Marker", props: { color: "yellow" } },
      { open: "<<", close: ">>", component: "Marker", props: { color: "red", size: "large" } },
    ]);
  });

  it("記号の最後に空白がなければ、足す", () => {
    const result = parseSetting("## line\n| 記号 | コンポーネント |\n|---|---|\n| # | LineTitle |");
    expect(result.lineRules[0].marker).toBe("# ");
  });

  it("項目がない見出しは、空にする", () => {
    const result = parseSetting("# Setting: Empty");
    expect(result.theme).toEqual({});
    expect(result.lineRules).toEqual([]);
  });

  it("列が足りないときは、行番号つきのエラーにする", () => {
    const broken = "## wrap\n| 開始 | 終了 | コンポーネント |\n|---|---|---|\n| `==` | `==` |";
    expect(() => parseSetting(broken)).toThrow(SettingParseError);
    expect(() => parseSetting(broken)).toThrow("4 行目");
  });
});
