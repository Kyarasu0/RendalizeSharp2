import type { ZipFiles } from "../Zip/readZip";

export interface FileNode {
  name: string;
  // zip の中の path(フォルダも、末尾に / をつけない)
  path: string;
  kind: "folder" | "file";
  children: FileNode[];
  // zip にはなく、置き場所のヒントとして、一覧にだけ出しているもの(グレーで出す)
  isHint?: boolean;
}

// path の一覧(「Name/」はフォルダの印)から、フォルダとファイルの tree を作る(フォルダが先、名前の順)
// hintPaths は、zip にない、ヒントだけの path(zip の path に、すでにあるものは、ヒントにならない)
const TOP_ORDER = ["Markdowns", "Settings", "Images", "Theme", "Components"];

export const buildFileTree = (paths: string[], hintPaths: string[] = []): FileNode[] => {
  const root: FileNode = { name: "", path: "", kind: "folder", children: [] };

  const addAll = (list: string[], isHint: boolean) => {
  for (const rawPath of list) {
    const isFolderMark = rawPath.endsWith("/");
    const segments = rawPath.split("/").filter((segment) => segment !== "");
    let parent = root;

    segments.forEach((name, index) => {
      const path = segments.slice(0, index + 1).join("/");
      const isLast = index === segments.length - 1;
      const kind = isLast && !isFolderMark ? "file" : "folder";
      let node = parent.children.find((child) => child.path === path);

      if (!node) {
        node = { name, path, kind, children: [], ...(isHint ? { isHint: true } : {}) };
        parent.children.push(node);
      }

      parent = node;
    });
  }
  };

  addAll(paths, false);
  addAll(hintPaths, true);

  const sortNodes = (nodes: FileNode[]): void => {
    nodes.sort((a, b) =>
      a.kind !== b.kind ? (a.kind === "folder" ? -1 : 1) : a.name.localeCompare(b.name),
    );
    nodes.forEach((node) => sortNodes(node.children));
  };

  sortNodes(root.children);
  // いちばん上のフォルダは、決まった順(Markdowns、Settings、Images、Theme、Components)。ほかは、そのあと
  const rank = (name: string): number => {
    const index = TOP_ORDER.indexOf(name);
    return index === -1 ? TOP_ORDER.length : index;
  };
  root.children.sort((a, b) =>
    a.kind !== b.kind ? (a.kind === "folder" ? -1 : 1) : rank(a.name) - rank(b.name),
  );
  return root.children;
};

// 本体が名前で探すフォルダ(名前を変えたり、消したりできない。zip にまだなくても、一覧には、空のフォルダとして出す)
export const FIXED_FOLDERS = [
  "Markdowns",
  "Settings",
  "Images",
  "Theme",
  "Theme/ColorPalettes",
  "Theme/FontPalettes",
  "Theme/FontSizePalettes",
];

// 自分の部品(TSX)を置く、アトミックデザインのフォルダ。本体は名前で探さないので、固定ではなく、置き場所のヒントだけ
export const COMPONENT_HINT_FOLDERS = [
  "Components",
  "Components/1-Atoms",
  "Components/2-Molecules",
  "Components/3-Organisms",
  "Components/4-Layouts",
];

export const isFixedFolder = (path: string): boolean => FIXED_FOLDERS.includes(path);

// 一覧に出すだけの、固定のフォルダの path(「Name/」はフォルダの印)。zip には書かない
export const fixedFolderHints = (): string[] =>
  [...FIXED_FOLDERS, ...COMPONENT_HINT_FOLDERS].map((folder) => `${folder}/`);

// 名前に使えるか(空、前後の空白、/、\、先頭の . は使えない)
export const isValidName = (name: string): boolean =>
  name.trim() !== "" && name === name.trim() && !/[/\\]/.test(name) && !name.startsWith(".");

export const joinPath = (folder: string, name: string): string =>
  folder === "" ? name : `${folder}/${name}`;

export const parentPathOf = (path: string): string => path.split("/").slice(0, -1).join("/");

export const baseNameOf = (path: string): string => path.split("/").pop() ?? path;

const isInside = (key: string, path: string): boolean =>
  key === path || key === `${path}/` || key.startsWith(`${path}/`);

// ファイルか、フォルダ(その中のすべて)を消す。入っていたフォルダが空になるときは、空のフォルダとして残す
export const deletePathFromFiles = (files: ZipFiles, path: string): ZipFiles => {
  const remaining: ZipFiles = Object.fromEntries(Object.entries(files).filter(([key]) => !isInside(key, path)));
  const parent = parentPathOf(path);

  if (parent !== "" && !Object.keys(remaining).some((key) => isInside(key, parent))) {
    remaining[`${parent}/`] = new Uint8Array();
  }

  return remaining;
};

// ファイルか、フォルダ(その中のすべて)の path を変える。同じ名前がすでにあるときは、変えずに null
export const renamePathInFiles = (files: ZipFiles, from: string, to: string): ZipFiles | null => {
  if (from === to) return files;

  const keys = Object.keys(files);
  const rest = keys.filter((key) => !isInside(key, from));
  const next: ZipFiles = {};

  if (rest.some((key) => isInside(key, to) || (!key.endsWith("/") && to.startsWith(`${key}/`)))) return null;

  for (const key of rest) next[key] = files[key];
  for (const key of keys.filter((key) => isInside(key, from))) next[to + key.slice(from.length)] = files[key];

  return next;
};

// 中を直せるファイルか(md と、部品のコード)
export const isEditablePath = (path: string): boolean => /\.(md|tsx|ts|jsx|js)$/i.test(path);

// 空のフォルダの印(「Name/」)を足す。すでに同じ名前があるときは、変えずに null
export const addFolderMark = (files: ZipFiles, path: string): ZipFiles | null =>
  Object.keys(files).some((key) => isInside(key, path) || (!key.endsWith("/") && path.startsWith(`${key}/`)))
    ? null
    : { ...files, [`${path}/`]: new Uint8Array() };
