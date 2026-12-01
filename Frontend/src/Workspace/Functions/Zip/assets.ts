const MIME_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".json": "application/json",
};

// ファイルの名前から、種類(MIME type)を決める
export const guessMimeType = (path: string): string => {
  const dotIndex = path.lastIndexOf(".");
  const extension = dotIndex < 0 ? "" : path.slice(dotIndex).toLowerCase();

  return MIME_TYPES[extension] ?? "application/octet-stream";
};

const normalizeReference = (reference: string): string =>
  reference.trim().replace(/\\/g, "/").replace(/^(\.\/|\/)+/, "");

// md に書かれたファイルの名前(images/a.png、a.png など)から、zip の中のファイルの URL を探す
export const findAssetUrl = (assetUrls: Record<string, string>, reference: string): string | undefined => {
  const normalized = normalizeReference(reference);
  if (normalized === "") return undefined;

  if (normalized in assetUrls) return assetUrls[normalized];

  // フォルダの名前が違っても、末尾が合えば使う
  const matchedPath = Object.keys(assetUrls).find(
    (path) => path.endsWith(`/${normalized}`) || path.split("/").pop() === normalized,
  );

  return matchedPath ? assetUrls[matchedPath] : undefined;
};

// 効果などで指定された画像や音の場所を、使える URL にする
//   zip の中のファイル → その blob: URL / https などの URL → そのまま / それ以外 → 公開しているファイル
export const resolveAssetSrc = (
  src: string | undefined,
  assetUrls: Record<string, string> | undefined,
  baseUrl: string,
): string | null => {
  if (!src || src.trim() === "") return null;

  const zipUrl = assetUrls ? findAssetUrl(assetUrls, src) : undefined;
  if (zipUrl) return zipUrl;

  if (/^(https?:|blob:|data:image\/)/i.test(src)) return src;

  return baseUrl + src.trim().replace(/^\/+/, "");
};

// ?file= で指定された名前の md の path を、zip の中から探す(指定がなければ、最初に表示する md)
export const findZipMarkdownPath = (
  markdowns: Record<string, string>,
  mainMarkdown: string | null,
  requested: string | null,
): string | null => {
  if (requested === null) return mainMarkdown;

  return (
    Object.keys(markdowns).find(
      (candidate) => candidate === requested || candidate.split("/").pop() === requested,
    ) ?? null
  );
};

// ?file= で指定された名前の md を、zip の中から探す
export const findZipMarkdown = (
  markdowns: Record<string, string>,
  mainMarkdown: string | null,
  requested: string | null,
): string | null => {
  const path = findZipMarkdownPath(markdowns, mainMarkdown, requested);

  return path !== null ? (markdowns[path] ?? null) : null;
};

const MAIN_MARKDOWN_NAMES = ["index.md", "main.md", "introduction.md"];

// zip の中で、最初に表示する md を決める(index.md、main.md、Introduction.md の順。なければ、名前の順の先頭)
export const pickMainMarkdown = (markdowns: Record<string, string>): string | null => {
  const paths = Object.keys(markdowns).sort();

  for (const name of MAIN_MARKDOWN_NAMES) {
    const matched = paths.find((path) => (path.split("/").pop() ?? path).toLowerCase() === name);
    if (matched) return matched;
  }

  return paths[0] ?? null;
};
