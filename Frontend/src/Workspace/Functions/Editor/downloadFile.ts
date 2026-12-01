// バイト列を、ファイルとして、ダウンロードさせる
export const downloadFile = (bytes: Uint8Array, fileName: string, mimeType: string): void => {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: mimeType }));
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.click();

  // ダウンロードが始まったあとで、URL を解放する
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
