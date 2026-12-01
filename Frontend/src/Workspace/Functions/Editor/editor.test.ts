import { strFromU8, strToU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { buildEditedZip } from "./buildEditedZip";
import { clearEdit, loadEdit, markdownEditKey, saveEdit, settingEditKey } from "./editStorage";
import type { StorageLike } from "./editStorage";

const createFakeStorage = (): StorageLike & { entries: Map<string, string> } => {
  const entries = new Map<string, string>();

  return {
    entries,
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => void entries.set(key, value),
    removeItem: (key) => void entries.delete(key),
  };
};

describe("editStorage", () => {
  it("編集を保存して、読み込み、消せる", () => {
    const storage = createFakeStorage();

    saveEdit(markdownEditKey("Introduction.md"), "# 編集", storage);
    expect(loadEdit(markdownEditKey("Introduction.md"), storage)).toBe("# 編集");

    clearEdit(markdownEditKey("Introduction.md"), storage);
    expect(loadEdit(markdownEditKey("Introduction.md"), storage)).toBeNull();
  });

  it("中身が空の編集は、保存せず、保存済みのものも編集として読まない(白紙で復元されないため)", () => {
    const storage = createFakeStorage();

    saveEdit(markdownEditKey("a.md"), "# 編集", storage);
    saveEdit(markdownEditKey("a.md"), "  \n ", storage);
    expect(loadEdit(markdownEditKey("a.md"), storage)).toBeNull();

    // すでに空の文字が保存されていても、読まない
    storage.entries.set("rendalize:edit:md:b.md", "");
    expect(loadEdit(markdownEditKey("b.md"), storage)).toBeNull();
  });

  it("md と Setting の編集は、別のキーで保存する", () => {
    const storage = createFakeStorage();

    saveEdit(markdownEditKey("a.md"), "md", storage);
    saveEdit(settingEditKey("Standard"), "setting", storage);

    expect(loadEdit(markdownEditKey("a.md"), storage)).toBe("md");
    expect(loadEdit(settingEditKey("Standard"), storage)).toBe("setting");
  });

  it("保存先が使えないとき(null)は、何もせずに済ませる", () => {
    expect(() => saveEdit("key", "text", null)).not.toThrow();
    expect(loadEdit("key", null)).toBeNull();
  });

  it("保存先が例外を投げても、止まらない", () => {
    const broken: StorageLike = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("full");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };

    expect(loadEdit("key", broken)).toBeNull();
    expect(() => saveEdit("key", "text", broken)).not.toThrow();
    expect(() => clearEdit("key", broken)).not.toThrow();
  });
});

describe("buildEditedZip", () => {
  it("元のファイルを残して、編集したファイルを重ねる", () => {
    const zip = buildEditedZip(
      { "index.md": strToU8("元"), "images/a.png": strToU8("PNG") },
      { "index.md": "編集後", "Settings/Mine.md": "# Setting: Mine" },
    );

    const files = unzipSync(zip);
    expect(strFromU8(files["index.md"])).toBe("編集後");
    expect(strFromU8(files["images/a.png"])).toBe("PNG");
    expect(strFromU8(files["Settings/Mine.md"])).toBe("# Setting: Mine");
  });

  it("元の zip がないとき(組み込みの md を編集したとき)も、zip にできる", () => {
    const files = unzipSync(buildEditedZip({}, { "Introduction.md": "# 編集" }));
    expect(Object.keys(files)).toEqual(["Introduction.md"]);
  });
});
