import { describe, expect, it } from "vitest";
import { createDraft, deleteDraft, DRAFT_TEMPLATE, loadDraftNames, nextDraftName } from "./drafts";
import type { StorageLike } from "./drafts";

const createFakeStorage = (): StorageLike & { entries: Map<string, string> } => {
  const entries = new Map<string, string>();

  return {
    entries,
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => void entries.set(key, value),
  };
};

describe("drafts", () => {
  it("まだ使っていない、次の名前を決める", () => {
    expect(nextDraftName([])).toBe("file1");
    expect(nextDraftName(["file1", "file2"])).toBe("file3");
    expect(nextDraftName(["file2"])).toBe("file1");
  });

  it("作るたびに、名前が増えて、覚えている", () => {
    const storage = createFakeStorage();

    expect(createDraft(storage)).toBe("file1");
    expect(createDraft(storage)).toBe("file2");
    expect(loadDraftNames(storage)).toEqual(["file1", "file2"]);
  });

  it("消すと、名前が空いて、また使える(消すまでは、増え続ける)", () => {
    const storage = createFakeStorage();
    createDraft(storage);
    createDraft(storage);
    createDraft(storage);

    deleteDraft("file2", storage);

    expect(loadDraftNames(storage)).toEqual(["file1", "file3"]);
    expect(createDraft(storage)).toBe("file2");
  });

  it("壊れた保存は、空として扱う", () => {
    const storage = createFakeStorage();
    storage.setItem("rendalize:drafts", "{壊れた");
    expect(loadDraftNames(storage)).toEqual([]);

    storage.setItem("rendalize:drafts", JSON.stringify([1, "file1", null]));
    expect(loadDraftNames(storage)).toEqual(["file1"]);
  });

  it("最初の md は、setting と最初のページを持つ", () => {
    expect(DRAFT_TEMPLATE).toContain("setting: Standard");
    expect(DRAFT_TEMPLATE).toContain("===");
  });
});
