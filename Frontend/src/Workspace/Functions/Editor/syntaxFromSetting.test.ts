import { describe, expect, it } from "vitest";
import { analyzeMarkdown } from "./analyzeMarkdown";
import { syntaxFromSetting } from "./syntaxFromSetting";

const SETTING = `## theme
background: Grid
## line
%: BulletList(group)
## wrap
~~,~~: Marker(color=yellow)
$$,$$: Math(raw, mode=inline)
`;

describe("syntaxFromSetting", () => {
  it("Setting の行頭の記号と、挟む記号を取り出す", () => {
    const syntax = syntaxFromSetting(SETTING);

    expect(syntax?.lineMarkers).toContain("%");
    expect(syntax?.wrapDelimiters).toContain("~~");
    expect(syntax?.wrapDelimiters).toContain("$$");
  });

  it("読めない Setting は null", () => {
    expect(syntaxFromSetting("## line\n???")).toBeNull();
  });

  it("Setting で決めた記号に、色がつく(標準にない記号も)", () => {
    const syntax = syntaxFromSetting(SETTING) ?? undefined;
    const types = (line: string) =>
      analyzeMarkdown(line, { shouldSplitPages: true, syntax })[0].tokens.map((token) => token.type);

    expect(types("% 項目")).toEqual(["listMarker"]);
    expect(types("a ~~強調~~ b")).toEqual(["wrap", "wrap"]);
    expect(types("式 $$x^2$$")).toEqual(["wrap", "wrap"]);
  });

  it("Setting が渡されないときは、標準の記号に色がつく", () => {
    const tokens = analyzeMarkdown("- ==大事==", { shouldSplitPages: true })[0].tokens;

    expect(tokens.map((token) => token.type)).toEqual(["listMarker", "wrap", "wrap"]);
  });
});
