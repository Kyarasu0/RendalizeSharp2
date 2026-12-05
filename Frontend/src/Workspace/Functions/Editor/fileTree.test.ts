import { strFromU8, strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { classifyZip, isDisplayMarkdown, settingNameOfPath } from "../Zip/classifyZip";
import { buildNewZipFiles, nextZipName } from "../Zip/newZip";
import { readZip } from "../Zip/readZip";
import {
  addFolderMark,
  buildFileTree,
  deletePathFromFiles,
  isFixedFolder,
  isValidName,
  renamePathInFiles,
  fixedFolderHints,
} from "./fileTree";

const files = (paths: string[]) =>
  Object.fromEntries(paths.map((path) => [path, strToU8(path.endsWith("/") ? "" : "x")]));

describe("buildFileTree", () => {
  it("フォルダが先、名前の順で、tree にする。空のフォルダも出す", () => {
    const tree = buildFileTree(["b.md", "Markdowns/index.md", "Markdowns/a/", "Settings/"]);

    expect(tree.map((node) => `${node.kind}:${node.name}`)).toEqual([
      "folder:Markdowns",
      "folder:Settings",
      "file:b.md",
    ]);
    expect(tree[0].children.map((node) => `${node.kind}:${node.path}`)).toEqual([
      "folder:Markdowns/a",
      "file:Markdowns/index.md",
    ]);
  });
});

describe("path の操作", () => {
  it("ファイルを消しても、入っていたフォルダは、空のフォルダとして残る", () => {
    const next = deletePathFromFiles(files(["Markdowns/index.md", "Settings/default.md"]), "Markdowns/index.md");
    expect(Object.keys(next).sort()).toEqual(["Markdowns/", "Settings/default.md"]);
  });

  it("フォルダを消すと、中のすべてが消える", () => {
    const next = deletePathFromFiles(files(["A/a.md", "A/b/c.md", "AB.md"]), "A");
    expect(Object.keys(next)).toEqual(["AB.md"]);
  });

  it("フォルダの名前を変えると、中のファイルの path も変わる", () => {
    const next = renamePathInFiles(files(["A/a.md", "A/b/c.md", "AB.md"]), "A", "C");
    expect(Object.keys(next ?? {}).sort()).toEqual(["AB.md", "C/a.md", "C/b/c.md"]);
  });

  it("同じ名前があるときは、名前を変えない", () => {
    expect(renamePathInFiles(files(["a.md", "b.md"]), "a.md", "b.md")).toBeNull();
    expect(renamePathInFiles(files(["A/a.md", "B/b.md"]), "A", "B")).toBeNull();
  });

  it("フォルダを作る(同じ名前があるときは作らない)", () => {
    expect(Object.keys(addFolderMark(files(["a.md"]), "Images") ?? {})).toContain("Images/");
    expect(addFolderMark(files(["Markdowns/a.md"]), "Markdowns")).toBeNull();
    expect(addFolderMark(files(["Markdowns/a.md"]), "Markdowns/sub")).not.toBeNull();
    expect(addFolderMark(files(["a.md"]), "a.md/x")).toBeNull();
  });

  it("名前に使えるかを調べる", () => {
    expect(isValidName("new.md")).toBe(true);
    expect(isValidName("")).toBe(false);
    expect(isValidName("a/b")).toBe(false);
    expect(isValidName(".hidden")).toBe(false);
    expect(isValidName(" a")).toBe(false);
  });
});

describe("新規作成した zip", () => {
  it("名前は、使っていない zip1.zip、zip2.zip ... にする", () => {
    expect(nextZipName([])).toBe("zip1.zip");
    expect(nextZipName(["zip1.zip", "zip3.zip"])).toBe("zip2.zip");
  });

  it("Settings/default.md と Markdowns/index.md が、最初から入っている", () => {
    const newFiles = buildNewZipFiles("# Setting: Standard\n\n## theme\ntitle: NormalTitle\n");
    const reloaded = readZip(zipSync(newFiles));
    const contents = classifyZip(reloaded);

    expect(Object.keys(contents.markdowns)).toEqual(["Markdowns/index.md"]);
    expect(Object.keys(contents.settings)).toEqual(["default"]);
    expect(contents.settings.default.startsWith("# Setting: default")).toBe(true);
    expect(strFromU8(reloaded["Markdowns/index.md"])).toContain("setting: default");
    // 空のフォルダの印も、保存と読み込みで残る(ファイルとしては数えない)
    expect(Object.keys(reloaded)).toEqual(expect.arrayContaining(["Settings/", "Markdowns/"]));
    expect(Object.keys(contents.assets)).toEqual([]);
  });

  it("md の種類を、path から見分ける", () => {
    expect(isDisplayMarkdown("Markdowns/index.md")).toBe(true);
    expect(isDisplayMarkdown("Settings/default.md")).toBe(false);
    expect(settingNameOfPath("Settings/default.md")).toBe("default");
    expect(settingNameOfPath("Markdowns/index.md")).toBeNull();
  });
});

describe("固定のフォルダ", () => {
  it("zip になくても、一覧に、空のフォルダとして出る", () => {
    const tree = buildFileTree(["Images/a.png"], fixedFolderHints());
    const names = tree.map((node) => node.name);

    expect(names).toEqual(expect.arrayContaining(["Markdowns", "Settings", "Theme", "Images"]));
    const theme = tree.find((node) => node.name === "Theme");
    expect(theme?.children.map((node) => node.name)).toEqual(["ColorPalettes", "FontPalettes", "FontSizePalettes"]);
  });

  it("部品(アトミックデザイン)の置き場も、グレーのヒントで出る", () => {
    const tree = buildFileTree([], fixedFolderHints());
    const components = tree.find((node) => node.name === "Components");

    expect(components?.isHint).toBe(true);
    expect(components?.children.map((node) => node.name)).toEqual(["1-Atoms", "2-Molecules", "3-Organisms", "4-Layouts"]);
    expect(isFixedFolder("Components")).toBe(false);
  });

  it("いちばん上のフォルダは、決まった順に並ぶ", () => {
    const tree = buildFileTree(["Zzz/a.md", "Aaa/b.md"], fixedFolderHints());

    expect(tree.map((node) => node.name)).toEqual(["Markdowns", "Settings", "Images", "Theme", "Components", "Aaa", "Zzz"]);
  });

  it("あるフォルダは、重ならない", () => {
    const tree = buildFileTree(["Markdowns/index.md"], fixedFolderHints());

    expect(tree.filter((node) => node.name === "Markdowns")).toHaveLength(1);
    expect(tree.find((node) => node.name === "Markdowns")?.children.map((node) => node.path)).toEqual(["Markdowns/index.md"]);
  });

  it("zip にないフォルダだけが、ヒント(グレー)になる", () => {
    const tree = buildFileTree(["Markdowns/index.md", "Images/a.png"], fixedFolderHints());
    const hint = (name: string) => tree.find((node) => node.name === name)?.isHint === true;

    expect(hint("Markdowns")).toBe(false);
    expect(hint("Images")).toBe(false);
    expect(hint("Settings")).toBe(true);
    expect(hint("Theme")).toBe(true);
  });

  it("本体が名前で探すフォルダだけが、固定", () => {
    expect(isFixedFolder("Markdowns")).toBe(true);
    expect(isFixedFolder("Theme/ColorPalettes")).toBe(true);
    expect(isFixedFolder("Images")).toBe(true);
    expect(isFixedFolder("Images/sub")).toBe(false);
    expect(isFixedFolder("Markdowns/sub")).toBe(false);
  });
});
