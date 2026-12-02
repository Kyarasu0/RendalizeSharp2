import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import {
  findAssetUrl,
  findZipMarkdown,
  guessMimeType,
  pickMainMarkdown,
  resolveAssetSrc,
} from "./assets";
import { buildZipBundle } from "./buildZipBundle";
import { classifyZip } from "./classifyZip";
import { compileComponents } from "./compileComponents";
import { readZip, ZipReadError } from "./readZip";

const makeZip = (files: Record<string, string>): Uint8Array =>
  zipSync(
    Object.fromEntries(
      Object.entries(files).map(([path, text]) => [path, strToU8(text)]),
    ),
  );

const host = { react: React, "react/jsx-runtime": jsxRuntime };

describe("readZip", () => {
  it("zip を展開して、ファイルの名前 → 中身にする", () => {
    const files = readZip(makeZip({ "a.md": "A", "images/b.png": "B" }));
    expect(Object.keys(files).sort()).toEqual(["a.md", "images/b.png"]);
  });

  it("隠しファイルと __MACOSX は、使わない", () => {
    const files = readZip(
      makeZip({ "a.md": "A", ".DS_Store": "x", "__MACOSX/a.md": "x" }),
    );
    expect(Object.keys(files)).toEqual(["a.md"]);
  });

  it("すべてが1つのフォルダの中なら、そのフォルダを外す", () => {
    const files = readZip(
      makeZip({ "mydeck/a.md": "A", "mydeck/images/b.png": "B" }),
    );
    expect(Object.keys(files).sort()).toEqual(["a.md", "images/b.png"]);
  });

  it("zip でないものは、読み込みのエラーにする", () => {
    expect(() => readZip(strToU8("zip ではありません"))).toThrow(ZipReadError);
  });

  it("ファイルが多すぎるときは、エラーにする", () => {
    const zip = makeZip({ "a.md": "A", "b.md": "B", "c.md": "C" });
    expect(() =>
      readZip(zip, { maxTotalBytes: 1000, maxFileCount: 2 }),
    ).toThrow("多すぎ");
  });

  it("展開すると大きすぎるときは、エラーにする", () => {
    const zip = makeZip({ "a.md": "x".repeat(500) });
    expect(() =>
      readZip(zip, { maxTotalBytes: 100, maxFileCount: 10 }),
    ).toThrow("大きすぎ");
  });
});

describe("classifyZip", () => {
  const contents = classifyZip(
    readZip(
      makeZip({
        "index.md": "# 題名\n本文",
        "Settings/Mine.md":
          "# Setting: Mine\n\n## theme\n| 項目 | 値 |\n|---|---|\n| background | Aurora |",
        "Theme/ColorPalettes/Mine.md":
          "# ColorPalette: Mine\n\n| 名前 | 値 |\n|---|---|\n| red | #f00 |",
        "Theme/FontPalettes/Mine.md":
          "# FontPalette: Mine\n\n| 名前 | 値 |\n|---|---|\n| body | sans-serif |",
        "components/Card.tsx": "export const Card = () => null;",
        "components/card.css": ".card {}",
        "images/a.png": "PNG",
      }),
    ),
  );

  it("入っているフォルダで、Setting とパレットを見分ける(名前はファイル名)", () => {
    expect(Object.keys(contents.settings)).toEqual(["Mine"]);
    expect(Object.keys(contents.colorPalettes)).toEqual(["Mine"]);
    expect(Object.keys(contents.fontPalettes)).toEqual(["Mine"]);
  });

  it("それ以外の md を、表示する md にする", () => {
    expect(Object.keys(contents.markdowns)).toEqual(["index.md"]);
  });

  it("コード、CSS、そのほかのファイルを分ける", () => {
    expect(Object.keys(contents.codeFiles)).toEqual(["components/Card.tsx"]);
    expect(Object.keys(contents.styleFiles)).toEqual(["components/card.css"]);
    expect(Object.keys(contents.assets)).toEqual(["images/a.png"]);
  });
});

describe("compileComponents", () => {
  it("TSX を変換して、export した部品を取り出す", async () => {
    const { components, errors } = await compileComponents(
      {
        "Hello.tsx":
          "export const Hello = ({ text }: { text: string }) => <b>{text}</b>;",
      },
      {},
      host,
    );

    expect(errors).toEqual([]);
    expect(
      renderToStaticMarkup(
        React.createElement(components.Hello, { text: "やあ" } as never),
      ),
    ).toBe("<b>やあ</b>");
  });

  it("zip の中のファイルを、相対パスで import できる", async () => {
    const { components, errors } = await compileComponents(
      {
        "Card.tsx":
          'import { label } from "./util"; export const Card = () => <i>{label()}</i>;',
        "util.ts": "export const label = (): string => 'ラベル';",
      },
      {},
      host,
    );

    expect(errors).toEqual([]);
    expect(
      renderToStaticMarkup(React.createElement(components.Card as never)),
    ).toBe("<i>ラベル</i>");
  });

  it("CSS を import すると、CSS を集める", async () => {
    const { css } = await compileComponents(
      { "Card.tsx": 'import "./card.css"; export const Card = () => null;' },
      { "card.css": ".card { color: red; }" },
      host,
    );

    expect(css).toBe(".card { color: red; }");
  });

  it("*.module.css は、クラス名を変えて、styles.名前 で使える(本体の部品と同じ書き方)", async () => {
    const { components, css, errors } = await compileComponents(
      {
        "Components/1-Atoms/Tag/Tag.tsx":
          'import styles from "./Tag.module.css"; export const Tag = () => <i className={styles.tag}>x</i>;',
      },
      {
        "Components/1-Atoms/Tag/Tag.module.css":
          ".tag { margin: 0.5rem; background: url(a.png); }",
      },
      host,
    );

    expect(errors).toEqual([]);
    const html = renderToStaticMarkup(
      React.createElement(components.Tag as never),
    );
    expect(html).toBe('<i class="z0-tag">x</i>');
    expect(css).toBe(
      ".tag { margin: 0.5rem; background: url(a.png); }\n.z0-tag { margin: 0.5rem; background: url(a.png); }",
    );
  });

  it("フォルダを分けた部品が、../ で別のフォルダのファイルを import できる", async () => {
    const { components, errors } = await compileComponents(
      {
        "Components/2-Molecules/Box/Box.tsx":
          'import { Tag } from "../../1-Atoms/Tag/Tag"; export const Box = () => <div><Tag /></div>;',
        "Components/1-Atoms/Tag/Tag.tsx": "export const Tag = () => <i>t</i>;",
      },
      {},
      host,
    );

    expect(errors).toEqual([]);
    expect(
      renderToStaticMarkup(React.createElement(components.Box as never)),
    ).toBe("<div><i>t</i></div>");
  });

  it("使えないパッケージの import は、エラーにする(ほかの部品は動く)", async () => {
    const { components, errors } = await compileComponents(
      {
        "Bad.tsx":
          'import pad from "left-pad"; export const Bad = () => pad("a");',
        "Good.tsx": "export const Good = () => null;",
      },
      {},
      host,
    );

    expect(Object.keys(components)).toEqual(["Good"]);
    expect(errors[0]).toContain("Bad.tsx");
    expect(errors[0]).toContain("left-pad");
  });

  it("書き間違えたファイルは、エラーにする", async () => {
    const { errors } = await compileComponents(
      { "Broken.tsx": "export const = ;" },
      {},
      host,
    );
    expect(errors).toHaveLength(1);
  });

  it("小文字で始まる export は、部品にしない", async () => {
    const { components } = await compileComponents(
      {
        "A.tsx":
          "export const helper = () => null; export const Part = () => null;",
      },
      {},
      host,
    );

    expect(Object.keys(components)).toEqual(["Part"]);
  });
});

describe("buildZipBundle", () => {
  const contents = classifyZip(
    readZip(
      makeZip({
        "index.md": "# 題名",
        "Settings/Mine.md":
          "# Setting: Mine\n\n## theme\n| 項目 | 値 |\n|---|---|\n| background | Aurora |",
        "ColorPalettes/Broken.md":
          "# ColorPalette: Broken\n\n| 名前 | 値 |\n|---|---|\n| 赤 | #f00 |",
        "Card.tsx": "export const Card = () => null;",
        "images/a.png": "PNG",
      }),
    ),
  );

  const createUrl = (_bytes: Uint8Array, mimeType: string) =>
    `blob:${mimeType}`;

  it("読み込めたものをまとめて、書き間違いは、理由つきのエラーにする", async () => {
    const bundle = await buildZipBundle("deck.zip", contents, {
      createUrl,
      moduleHost: host,
      shouldRunCode: true,
    });

    expect(bundle.mainMarkdown).toBe("index.md");
    expect(bundle.settings.Mine.theme.background).toBe("Aurora");
    expect(bundle.assetUrls["images/a.png"]).toBe("blob:image/png");
    expect(Object.keys(bundle.components)).toEqual(["Card"]);
    expect(bundle.errors.some((error) => error.includes("Broken"))).toBe(true);
    expect(bundle.hasCode).toBe(true);
  });

  it("確認が済んでいないときは、コードを動かさない", async () => {
    const bundle = await buildZipBundle("deck.zip", contents, {
      createUrl,
      moduleHost: host,
      shouldRunCode: false,
    });

    expect(bundle.components).toEqual({});
    expect(bundle.hasCode).toBe(true);
  });
});

describe("assets", () => {
  it("ファイルの名前から、種類を決める", () => {
    expect(guessMimeType("a.PNG")).toBe("image/png");
    expect(guessMimeType("font.otf")).toBe("font/otf");
    expect(guessMimeType("unknown.xyz")).toBe("application/octet-stream");
  });

  it("md に書かれた名前から、zip の中のファイルを探す", () => {
    const urls = { "images/a.png": "blob:a", "b.png": "blob:b" };
    expect(findAssetUrl(urls, "images/a.png")).toBe("blob:a");
    expect(findAssetUrl(urls, "./images/a.png")).toBe("blob:a");
    expect(findAssetUrl(urls, "a.png")).toBe("blob:a");
    expect(findAssetUrl(urls, "missing.png")).toBeUndefined();
  });

  it("効果などの画像の場所を、使える URL にする", () => {
    const urls = { "images/a.png": "blob:a" };
    expect(resolveAssetSrc("a.png", urls, "/base/")).toBe("blob:a");
    expect(resolveAssetSrc("https://example.com/b.png", urls, "/base/")).toBe(
      "https://example.com/b.png",
    );
    expect(
      resolveAssetSrc("Samples/Images/star.svg", undefined, "/base/"),
    ).toBe("/base/Samples/Images/star.svg");
    expect(resolveAssetSrc("javascript:alert(1)", undefined, "/base/")).toBe(
      "/base/javascript:alert(1)",
    );
    expect(resolveAssetSrc(undefined, urls, "/base/")).toBeNull();
  });

  it("?file= の名前の md を、zip の中から探す", () => {
    const markdowns = { "index.md": "A", "docs/page.md": "B" };
    expect(findZipMarkdown(markdowns, "index.md", null)).toBe("A");
    expect(findZipMarkdown(markdowns, "index.md", "page.md")).toBe("B");
    expect(findZipMarkdown(markdowns, "index.md", "docs/page.md")).toBe("B");
    expect(findZipMarkdown(markdowns, "index.md", "none.md")).toBeNull();
  });

  it("最初に表示する md を決める", () => {
    expect(pickMainMarkdown({ "z.md": "", "index.md": "" })).toBe("index.md");
    expect(pickMainMarkdown({ "z.md": "", "a.md": "" })).toBe("a.md");
    expect(pickMainMarkdown({})).toBeNull();
  });
});
