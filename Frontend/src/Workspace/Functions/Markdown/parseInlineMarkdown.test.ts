import { describe, expect, it } from "vitest";
import { parseInlineMarkdown } from "./parseInlineMarkdown";

describe("parseInlineMarkdown", () => {
  it("ふつうの文章は、そのまま文字にする", () => {
    expect(parseInlineMarkdown("こんにちは")).toEqual([{ kind: "text", text: "こんにちは" }]);
  });

  it("**太字**、*斜体*、~~取り消し~~ を読む", () => {
    expect(parseInlineMarkdown("**a** *b* ~~c~~")).toMatchObject([
      { kind: "bold", children: [{ kind: "text", text: "a" }] },
      { kind: "text", text: " " },
      { kind: "italic", children: [{ kind: "text", text: "b" }] },
      { kind: "text", text: " " },
      { kind: "delete", children: [{ kind: "text", text: "c" }] },
    ]);
  });

  it("`コード` の中は、読まない", () => {
    expect(parseInlineMarkdown("`**a**`")).toEqual([{ kind: "code", text: "**a**" }]);
  });

  it("[リンク](URL) を読む", () => {
    expect(parseInlineMarkdown("[a](https://example.com)")).toMatchObject([
      { kind: "link", href: "https://example.com", children: [{ kind: "text", text: "a" }] },
    ]);
  });

  it("![説明](場所) を、画像にする(zip の中のファイルの名前でもよい)", () => {
    expect(parseInlineMarkdown("![ロゴ](images/logo.png)")).toEqual([
      { kind: "image", src: "images/logo.png", alt: "ロゴ" },
    ]);
    expect(parseInlineMarkdown("![a](https://example.com/a.png)")).toMatchObject([{ kind: "image" }]);
  });

  it("javascript: や data: の画像は、説明の文字だけにする", () => {
    expect(parseInlineMarkdown("![悪](javascript:alert(1))")).not.toContainEqual(
      expect.objectContaining({ kind: "image" }),
    );
    expect(parseInlineMarkdown("![悪](data:text/html,x)")).toEqual([{ kind: "text", text: "悪" }]);
  });

  it("javascript: のリンクは、文字だけにする", () => {
    expect(parseInlineMarkdown("[a](javascript:alert(1))")).not.toContainEqual(
      expect.objectContaining({ kind: "link" }),
    );
  });

  it("見出しやリストの記号は、読まずに、そのまま文字にする", () => {
    expect(parseInlineMarkdown("# 見出しではない")).toEqual([
      { kind: "text", text: "# 見出しではない" },
    ]);
    expect(parseInlineMarkdown("- 項目ではない")).toEqual([
      { kind: "text", text: "- 項目ではない" },
    ]);
  });

  it("前後に空白がある * は、記号として扱わない", () => {
    expect(parseInlineMarkdown("a * b * c")).toEqual([{ kind: "text", text: "a * b * c" }]);
  });

  it("\\ で、記号をただの文字にする", () => {
    expect(parseInlineMarkdown("\\*a\\*")).toEqual([{ kind: "text", text: "*a*" }]);
  });
});
