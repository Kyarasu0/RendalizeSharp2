import type { AspectRatio } from "../Slide/parseAspectRatio";

export interface SlideSize {
  width: number;
  height: number;
}

// スライドを、固定の幅(px)で組んだときの、大きさ(縦横比に合わせる)
export const computeSlideSize = (aspectRatio: AspectRatio, designWidth: number): SlideSize => ({
  width: designWidth,
  height: (designWidth * aspectRatio.height) / aspectRatio.width,
});

// 印刷するときの、1ページの大きさ(余白なし。スライド1枚が、1ページになる)
export const buildPageStyle = (size: SlideSize): string =>
  `@page { size: ${size.width}px ${size.height}px; margin: 0; }`;

// ファイルの名前に使えない文字を、_ にする(題名がなければ、既定の名前)
export const toFileName = (title: string | null, extension: string): string => {
  const base = (title ?? "").replace(/[\\/:*?"<>|]/g, "_").trim();

  return `${base === "" ? "rendalize" : base}.${extension}`;
};

const PPTX_WIDTH_INCHES = 10;

// PPTX の1枚の大きさ(インチ。幅は 10 に決めて、高さは縦横比に合わせる)
export const computePptxSize = (aspectRatio: AspectRatio): SlideSize => ({
  width: PPTX_WIDTH_INCHES,
  height: (PPTX_WIDTH_INCHES * aspectRatio.height) / aspectRatio.width,
});
