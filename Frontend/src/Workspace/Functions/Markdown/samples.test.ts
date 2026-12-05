import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ContentNode } from "../../../Core/Types";
import { ComponentsRegistry } from "../../../Core/Registries/ComponentsRegistry";
import { parseSetting } from "../Setting/parseSetting";
import { runPipelines } from "../Pipelines/runPipelines";
import { NEW_ZIP_MARKDOWN } from "../Zip/newZip";
import { parseMarkdown } from "./parseMarkdown";

const HTML_TAGS = ["h1", "h2", "h3", "h4", "h5", "h6"];
const SAMPLES_DIR = "public/Samples/Markdowns";

const settings = Object.fromEntries(
  readdirSync("src/Workspace/Settings")
    .filter((name) => name.endsWith(".md"))
    .map((name) => [name.replace(/\.md$/, ""), parseSetting(readFileSync(`src/Workspace/Settings/${name}`, "utf8"))]),
);

// 描画に出る、エラーと、未登録の部品を集める
const collectProblems = (nodes: ContentNode[], problems: string[]) => {
  for (const node of nodes) {
    if (node.kind !== "component") continue;
    if (node.name === "RenderError") problems.push(`RenderError: ${String(node.props.message)}`);
    else if (!HTML_TAGS.includes(node.name) && !(node.name in ComponentsRegistry)) problems.push(`未登録: ${node.name}`);
    collectProblems(node.children, problems);
    for (const item of node.items ?? []) collectProblems(item, problems);
  }
};

const check = (raw: string): string[] => {
  const parsed = parseMarkdown(raw);
  const setting = settings[parsed.meta.setting ?? ""] ?? settings.Standard;
  expect(setting).toBeDefined();
  const problems: string[] = [];

  parsed.pages.forEach((page, pageIndex) => {
    page.regions.forEach((region) => {
      if (region.cardName && !(region.cardName in ComponentsRegistry)) problems.push(`p${pageIndex + 1} 未登録の Card: ${region.cardName}`);
      collectProblems(runPipelines(region.content, { lineRules: setting.lineRules, wrapRules: setting.wrapRules }), problems);
    });
  });

  return problems;
};

describe("見本の md", () => {
  for (const name of readdirSync(SAMPLES_DIR).filter((file) => file.endsWith(".md"))) {
    it(`${name} は、エラーなく描ける`, () => {
      expect(check(readFileSync(`${SAMPLES_DIR}/${name}`, "utf8"))).toEqual([]);
    });
  }

  it("新しい zip の見本は、エラーなく描ける", () => {
    expect(check(NEW_ZIP_MARKDOWN)).toEqual([]);
  });
});

describe("新しい zip の見本の、Timeline と ProjectsList", () => {
  it("挟み型の記号から、部品になる", () => {
    const setting = settings.Standard;
    const names: string[] = [];
    for (const page of parseMarkdown(NEW_ZIP_MARKDOWN).pages) {
      for (const region of page.regions) {
        for (const node of runPipelines(region.content, { lineRules: setting.lineRules, wrapRules: setting.wrapRules })) {
          if (node.kind === "component") names.push(node.name);
        }
      }
    }
    expect(names).toContain("Timeline");
    expect(names).toContain("ProjectsList");
  });
});
