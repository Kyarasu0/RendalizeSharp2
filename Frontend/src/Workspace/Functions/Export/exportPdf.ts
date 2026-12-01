// スライドを、1スライド1ページの PDF にする(ブラウザの印刷で、「PDF に保存」を選ぶ)。
// 印刷用のレイアウトは、SlideMode が用意している。文字は、選べる形のまま残る。
export const exportPdf = (documentTitle: string): void => {
  const originalTitle = document.title;

  // 「PDF に保存」のとき、ファイルの名前の初期値になる
  document.title = documentTitle;

  // 印刷が終わったら(キャンセルでも)、題名を戻す
  window.addEventListener(
    "afterprint",
    () => {
      document.title = originalTitle;
    },
    { once: true },
  );

  window.print();
};
