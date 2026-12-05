import { unzipSync } from "fflate";

export type ZipFiles = Record<string, Uint8Array>;

export interface ZipLimits {
  maxTotalBytes: number;
  maxFileCount: number;
}

// 巨大な zip や、大量のファイルで、ブラウザが固まらないようにする
const DEFAULT_LIMITS: ZipLimits = { maxTotalBytes: 80 * 1024 * 1024, maxFileCount: 1000 };

export class ZipReadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ZipReadError";
  }
}

// 隠しファイル(.DS_Store など)と、macOS のゴミ(__MACOSX)は、使わない
// (空のフォルダを残すため、「Name/」というフォルダの印は、そのまま残す)
const shouldSkip = (path: string): boolean =>
  path.split("/").some((segment) => segment === ".." || segment.startsWith(".") || segment === "__MACOSX");

const normalizePath = (path: string): string => path.replace(/\\/g, "/").replace(/^(\.\/|\/)+/, "");

// すべてのファイルが同じフォルダの中にあるときは、そのフォルダを外す(フォルダごと zip にした場合)
const stripCommonFolder = (files: ZipFiles): ZipFiles => {
  const paths = Object.keys(files);
  const firstSegments = new Set(paths.map((path) => path.split("/")[0]));
  const isAllInOneFolder = firstSegments.size === 1 && paths.every((path) => path.includes("/"));

  if (!isAllInOneFolder) return files;

  const prefixLength = paths[0].indexOf("/") + 1;
  return Object.fromEntries(
    paths
      .map((path) => [path.slice(prefixLength), files[path]] as const)
      .filter(([path]) => path !== ""),
  );
};

// zip を展開して、ファイルの名前 → 中身にする
export const readZip = (bytes: Uint8Array, limits: ZipLimits = DEFAULT_LIMITS): ZipFiles => {
  let totalBytes = 0;
  let fileCount = 0;
  let unzipped: ZipFiles;

  try {
    unzipped = unzipSync(bytes, {
      filter: (file) => {
        fileCount++;
        totalBytes += file.originalSize;

        if (fileCount > limits.maxFileCount) {
          throw new ZipReadError(`ファイルが多すぎます(${limits.maxFileCount} 個まで)`);
        }

        if (totalBytes > limits.maxTotalBytes) {
          throw new ZipReadError(
            `展開すると大きすぎます(${Math.round(limits.maxTotalBytes / 1024 / 1024)}MB まで)`,
          );
        }

        return true;
      },
    });
  } catch (error) {
    if (error instanceof ZipReadError) throw error;
    throw new ZipReadError("zip として読めませんでした");
  }

  const files: ZipFiles = {};

  for (const [rawPath, data] of Object.entries(unzipped)) {
    const path = normalizePath(rawPath);
    if (path !== "" && !shouldSkip(path)) files[path] = data;
  }

  return stripCommonFolder(files);
};
