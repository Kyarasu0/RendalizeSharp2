const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"];

const DEFAULT_FOLDER = "images";

const MIME_EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

export const isImagePath = (path: string): boolean => {
  const lower = path.toLowerCase();
  return IMAGE_EXTENSIONS.some((extension) => lower.endsWith(extension));
};

// 貼り付けた画像を入れるフォルダ(zip に、すでにある画像のフォルダ。なければ images)
export const pickImageFolder = (assetPaths: string[]): string => {
  const firstImage = assetPaths.filter(isImagePath).sort()[0];
  if (!firstImage) return DEFAULT_FOLDER;

  const slashIndex = firstImage.lastIndexOf("/");
  return slashIndex < 0 ? "" : firstImage.slice(0, slashIndex);
};

const pad = (value: number): string => String(value).padStart(2, "0");

// 貼り付けた画像の、zip の中の path(pasted-日付-時刻.png。同じ名前があれば、番号を足す)
export const makePastedImagePath = (
  folder: string,
  mimeType: string,
  now: Date,
  existingPaths: string[],
): string => {
  const extension = MIME_EXTENSIONS[mimeType] ?? "png";
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const prefix = folder === "" ? "" : `${folder}/`;

  let path = `${prefix}pasted-${stamp}.${extension}`;
  for (let number = 2; existingPaths.includes(path); number += 1) {
    path = `${prefix}pasted-${stamp}-${number}.${extension}`;
  }

  return path;
};

// 画像の path を、エディタに入れる文字にする(md では ![](path)、Setting とコードでは path のまま)
export const formatImageReference = (path: string, kind: "markdown" | "setting" | "tsx"): string =>
  kind === "markdown" ? `![](${path})` : path;
