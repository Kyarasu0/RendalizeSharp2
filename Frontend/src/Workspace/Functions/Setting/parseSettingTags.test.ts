import { describe, expect, it } from "vitest";
import { SettingsRegistry } from "../../../Core/Registries/SettingsRegistry";
import { parseSetting } from "./parseSetting";

describe("parseSetting(タグと block)", () => {
  it("line の対応先は、HTML のタグでも、コンポーネントの名前でも、同じように書ける", () => {
    const { lineRules } = parseSetting(
      "## line\n##: h1(color=text, fontSize=heading, align=left)\n-: CheckList(group, color=primary, align=center)",
    );

    expect(lineRules).toEqual([
      { marker: "## ", component: "h1", group: false, props: { color: "text", fontSize: "heading", align: "left" } },
      { marker: "- ", component: "CheckList", group: true, props: { color: "primary", align: "center" } },
    ]);
  });

  it("``` や [ ] を、複数行の挟み型(block)として書ける", () => {
    const { wrapRules } = parseSetting(
      "## wrap\n```,```: CodeBlock(block, font=mono)\ntime|,|: Timeline(block, rows=5)\n[[,]]: ProjectsList(block, columns=2)",
    );

    expect(wrapRules).toEqual([
      { open: "```", close: "```", component: "CodeBlock", props: { font: "mono" }, block: true },
      { open: "time|", close: "|", component: "Timeline", props: { rows: "5" }, block: true },
      { open: "[[", close: "]]", component: "ProjectsList", props: { columns: "2" }, block: true },
    ]);
  });

  it("wrap に、block 以外の名前だけの指定を書くと、エラー", () => {
    expect(() => parseSetting("## wrap\n==,==: Marker(group)")).toThrow("group");
  });

  it("標準の Setting に、Page、Layout、Card の既定と、各部品の引数がある", () => {
    const setting = SettingsRegistry.Standard;

    expect(setting.page.defaultPage).toContain("Page(");
    expect(setting.page.defaultLayout).toBe("columns");
    expect(setting.page.defaultCard).toContain("NormalCard(");
    expect(setting.lineRules.map((rule) => rule.component)).toEqual(
      expect.arrayContaining(["h1", "h2", "h3", "CheckList", "BulletList", "IconList"]),
    );
    expect(setting.lineRules.find((rule) => rule.component === "CheckList")?.props).toMatchObject({
      color: "primary",
      font: "body",
      fontSize: "body",
      align: "left",
    });
    expect(setting.wrapRules.filter((rule) => rule.block).map((rule) => rule.component)).toEqual([
      "CodeBlock",
      "Math",
      "Timeline",
      "ProjectsList",
    ]);
  });
});
