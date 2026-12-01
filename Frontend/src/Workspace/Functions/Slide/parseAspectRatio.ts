export interface AspectRatio {
  width: number;
  height: number;
}

const DEFAULT_ASPECT_RATIO: AspectRatio = { width: 16, height: 9 };
const ASPECT_RATIO = /^(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)$/;

// 「16:9」「4:3」のような縦横比を読む。書き方が違うときは、16:9 にする
export const parseAspectRatio = (text: string | undefined): AspectRatio => {
  const match = text?.trim().match(ASPECT_RATIO);
  if (!match) return DEFAULT_ASPECT_RATIO;

  const width = Number(match[1]);
  const height = Number(match[2]);

  return width > 0 && height > 0 ? { width, height } : DEFAULT_ASPECT_RATIO;
};
