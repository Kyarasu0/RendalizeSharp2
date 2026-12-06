import { downloadFile } from "../Editor/downloadFile";
import type { SlideSize } from "./exportLayout";

const PPTX_MIME_TYPE = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
// 画像の細かさ(2 なら、画面の2倍の細かさ)
const IMAGE_PIXEL_RATIO = 2;

const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

// zip の画像(blob: の URL)は、そのままでは画像にできず、書き出しが失敗する。
// 画像にする間だけ、埋め込み形式(data URL)に差し替えて、あとで元に戻す。
const inlineBlobImages = async (element: HTMLElement): Promise<() => void> => {
  const restores: Array<() => void> = [];

  const images = [...element.querySelectorAll<HTMLImageElement>("img")].filter((image) =>
    image.src.startsWith("blob:"),
  );

  await Promise.all(
    images.map(async (image) => {
      const originalSrc = image.src;
      const dataUrl = await blobToDataUrl(await (await fetch(originalSrc)).blob());
      image.src = dataUrl;
      await image.decode().catch(() => undefined);
      restores.push(() => {
        image.src = originalSrc;
      });
    }),
  );

  return () => restores.forEach((restore) => restore());
};

// スライド1枚を、画像(PNG)にして貼り付けた PPTX を作って、ダウンロードする。
// 画像にするので、PowerPoint では編集できず、アニメーションと音も含まれない。
// 重いライブラリは、書き出すときだけ読み込む。
export const exportPptx = async (
  slideElements: HTMLElement[],
  pptxSize: SlideSize,
  fileName: string,
): Promise<void> => {
  if (slideElements.length === 0) throw new Error("書き出すスライドがありません");

  const [{ toPng }, { default: PptxGenJS }] = await Promise.all([
    import("html-to-image"),
    import("pptxgenjs"),
  ]);

  // フォントの読み込みが終わってから、画像にする
  await document.fonts.ready;

  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "RENDALIZE", width: pptxSize.width, height: pptxSize.height });
  pptx.layout = "RENDALIZE";

  // 画面の外に置いてあるスライドを、画像にする(順番に。同時にやると、重くなる)
  for (const element of slideElements) {
    const restoreImages = await inlineBlobImages(element);
    let dataUrl: string;

    try {
      dataUrl = await toPng(element, {
        pixelRatio: IMAGE_PIXEL_RATIO,
        cacheBust: true,
        // 画面の外に置いた位置を、画像には持ち込まない
        style: { position: "static", left: "0", top: "0" },
      });
    } finally {
      restoreImages();
    }

    pptx.addSlide().addImage({ data: dataUrl, x: 0, y: 0, w: pptxSize.width, h: pptxSize.height });
  }

  const buffer = (await pptx.write({ outputType: "arraybuffer" })) as ArrayBuffer;
  downloadFile(new Uint8Array(buffer), fileName, PPTX_MIME_TYPE);
};
