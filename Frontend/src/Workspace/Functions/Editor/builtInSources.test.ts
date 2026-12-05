import { describe, expect, it } from "vitest";
import { builtInSourcePaths, loadBuiltInSource, toZipPath } from "./builtInSources";

describe("builtInSources", () => {
  it("path を、zip と同じ形にする", () => {
    expect(toZipPath("/src/Workspace/Components/1-Atoms/a/A.tsx")).toBe("Components/1-Atoms/a/A.tsx");
  });

  it("部品、パレット、Setting が入り、テストは入らない", () => {
    const paths = builtInSourcePaths();

    expect(paths.some((path) => path.startsWith("Components/1-Atoms/"))).toBe(true);
    expect(paths).toContain("Theme/ColorPalettes/Standard.md");
    expect(paths).toContain("Settings/Standard.md");
    expect(paths.some((path) => path.endsWith(".test.tsx") || path.endsWith(".test.ts"))).toBe(false);
  });

  it("文字を読める", async () => {
    expect(await loadBuiltInSource("Settings/Standard.md")).toContain("# Setting: Standard");
    expect(await loadBuiltInSource("Nothing/none.md")).toBeNull();
  });
});
