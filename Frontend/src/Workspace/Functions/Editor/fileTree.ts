import type { ZipFiles } from "../Zip/readZip";

export interface FileNode {
  name: string;
  // zip の中の path(フォルダも、末尾に / をつけない)
  path: string;
  kind: "folder" | "file";
  children: FileNode[];
}

// path の一覧(「Name/」はフォルダの印)から、フォルダとファイルの tree を作る(フォルダが先、名前の順)
export const buildFileTree = (paths: string[]): FileNode[] => {
  const root: FileNode = { name: "", path: "", kind: "folder", children: [] };

  for (const rawPath of paths) {
    const isFolderMark = rawPath.endsWith("/");
    const segments = rawPath.split("/").filter((segment) => segment !== "");
    let parent = root;

    segments.forEach((name, index) => {
      const path = segments.slice(0, index + 1).join("/");
      const isLast = index === segments.length - 1;
      const kind = isLast && !isFolderMark ? "file" : "folder";
      let node = parent.children.find((child) => child.path === path);

      if (!node) {
        node = { name, path, kind, children: [] };
        parent.children.push(node);
      }

      parent = node;
    });
  }

  const sortNodes = (nodes: FileNode[]): void => {
    nodes.sort((a, b) =>
      a.kind !== b.kind ? (a.kind === "folder" ? -1 : 1) : a.name.localeCompare(b.name),
    );
    nodes.forEach((node) => sortNodes(node.children));
  };

  sortNodes(root.children);
  return root.children;
};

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
