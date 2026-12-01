import { describe, expect, it } from "vitest";
import { resolveIcon } from "./resolveIcon";

describe("resolveIcon", () => {
  it("lucide のアイコンの名前から、アイコンを探す", () => {
    expect(resolveIcon("Rocket")).not.toBeNull();
    expect(resolveIcon(" Lightbulb ")).not.toBeNull();
  });

  it("ない名前、空の名前は、null にする", () => {
    expect(resolveIcon("NoSuchIcon")).toBeNull();
    expect(resolveIcon("")).toBeNull();
    expect(resolveIcon(undefined)).toBeNull();
  });
});
