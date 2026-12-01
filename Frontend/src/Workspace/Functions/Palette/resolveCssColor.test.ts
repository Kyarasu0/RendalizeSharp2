import { describe, expect, it } from "vitest";
import { resolveCssColor } from "./resolveCssColor";

describe("resolveCssColor", () => {
  it("パレットの名前は、変数にする", () => {
    expect(resolveCssColor("accent")).toBe("var(--color-accent)");
  });

  it("#色 などは、そのまま使う", () => {
    expect(resolveCssColor("#fd7979")).toBe("#fd7979");
  });

  it("旧版の bg-sky-500 は、パレットの近い色にする", () => {
    expect(resolveCssColor("bg-sky-500")).toBe("var(--color-blue)");
    expect(resolveCssColor("bg-amber-500")).toBe("var(--color-yellow)");
    expect(resolveCssColor("bg-unknown-500")).toBe("var(--color-primary)");
  });

  it("書いていないときは、既定の色", () => {
    expect(resolveCssColor(undefined)).toBe("var(--color-primary)");
    expect(resolveCssColor("  ")).toBe("var(--color-primary)");
  });
});
