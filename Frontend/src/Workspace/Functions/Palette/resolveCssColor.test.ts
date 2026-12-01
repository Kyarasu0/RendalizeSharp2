import { describe, expect, it } from "vitest";
import { resolveCssColor } from "./resolveCssColor";

describe("resolveCssColor", () => {
  it("パレットの名前は、変数にする", () => {
    expect(resolveCssColor("accent")).toBe("var(--color-accent)");
  });

  it("#色 などは、そのまま使う", () => {
    expect(resolveCssColor("#fd7979")).toBe("#fd7979");
  });

  it("書いていないときは、既定の色", () => {
    expect(resolveCssColor(undefined)).toBe("var(--color-primary)");
    expect(resolveCssColor("  ")).toBe("var(--color-primary)");
  });
});
