export interface AspectRatio {
  width: number;
  height: number;
}

const DEFAULT_ASPECT_RATIO: AspectRatio = { width: 16, height: 9 };
const ASPECT_RATIO = /^(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)$/;

const SCREEN_VALUES = ["screen", "fit", "画面いっぱい"];

// 「screen」(画面いっぱい)の指定か。このときスライドは、画面の形にそのまま合わせる(黒い帯が出ない)。
// PDF と PPTX は、画面の形が決まらないので、16:9 で書き出す
export const isScreenAspect = (text: string | undefined): boolean =>
  SCREEN_VALUES.includes((text ?? "").trim().toLowerCase());

// 「16:9」「4:3」のような縦横比を読む。書き方が違うとき(画面いっぱいを含む)は、16:9 にする
export const parseAspectRatio = (text: string | undefined): AspectRatio => {
  const match = text?.trim().match(ASPECT_RATIO);
  if (!match) return DEFAULT_ASPECT_RATIO;

  const width = Number(match[1]);
  const height = Number(match[2]);

  return width > 0 && height > 0 ? { width, height } : DEFAULT_ASPECT_RATIO;
};
